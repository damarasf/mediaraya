"""Mesin cadangan Mediaraya (yt-dlp + ffmpeg).

Dipanggil server Mediaraya hanya bila cobalt menjawab service.unsupported atau
link.unsupported. Kontraknya meniru cobalt: POST /resolve mengembalikan
{"status": "tunnel", "url": "file/<token>", "filename": ...}, lalu browser
mengunduh dari GET /file/<token> (sekali pakai, berlaku TOKEN_TTL detik).

Link pengguna tidak pernah ditulis ke log.
"""
from __future__ import annotations

import asyncio
import hmac
import ipaddress
import os
import re
import secrets
import shutil
import socket
import tempfile
import time
from dataclasses import dataclass, field
from typing import Literal, Optional
from urllib.parse import urlsplit

from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field
from starlette.background import BackgroundTask

API_KEY = os.environ.get("FALLBACK_API_KEY", "")
DURATION_LIMIT = int(os.environ.get("DURATION_LIMIT", "10800"))
TOKEN_TTL = int(os.environ.get("TUNNEL_LIFESPAN", "90"))
MAX_JOBS = int(os.environ.get("MAX_JOBS", "2"))
MAX_FILESIZE = int(os.environ.get("MAX_FILESIZE_MB", "2048")) * 1024 * 1024

Mode = Literal["auto", "audio", "mute"]
Quality = Literal["max", "4320", "2160", "1440", "1080", "720", "480", "360", "240", "144"]
AudioFormat = Literal["best", "mp3", "ogg", "wav", "opus"]
Bitrate = Literal["320", "256", "128", "96", "64"]


class ResolveBody(BaseModel):
    url: str = Field(max_length=2048)
    mode: Mode = "auto"
    quality: Quality = "1080"
    audioFormat: AudioFormat = "mp3"
    audioBitrate: Bitrate = "128"


@dataclass
class Job:
    url: str
    mode: str
    quality: str
    audio_format: str
    audio_bitrate: str
    filename: str
    created: float = field(default_factory=time.monotonic)


TOKENS: dict[str, Job] = {}
SLOTS = asyncio.Semaphore(MAX_JOBS)
app = FastAPI(title="Mediaraya fallback", docs_url=None, redoc_url=None, openapi_url=None)


class Unsupported(Exception):
    """yt-dlp tidak mengenali link ini."""


def error(code: str, context: Optional[dict] = None) -> JSONResponse:
    payload: dict = {"status": "error", "error": {"code": f"error.api.{code}"}}
    if context:
        payload["error"]["context"] = context
    return JSONResponse(payload)


# ---------- keamanan ----------

def check_key(authorization: Optional[str]) -> None:
    expected = f"Api-Key {API_KEY}"
    if not API_KEY or not authorization or not hmac.compare_digest(authorization.encode(), expected.encode()):
        raise HTTPException(status_code=401, detail="unauthorized")


def is_public_url(url: str) -> bool:
    """Tolak skema selain http(s) dan host yang mengarah ke alamat internal (anti SSRF)."""
    try:
        parts = urlsplit(url)
    except ValueError:
        return False
    if parts.scheme not in ("http", "https") or not parts.hostname or parts.username or parts.password:
        return False
    host = parts.hostname.lower()
    if host == "localhost" or host.endswith((".localhost", ".local", ".internal", ".lan", ".home.arpa")):
        return False
    try:
        infos = socket.getaddrinfo(host, None)
    except OSError:
        return False
    for info in infos:
        ip = ipaddress.ip_address(info[4][0].split("%")[0])
        if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped:
            ip = ip.ipv4_mapped
        if not ip.is_global:
            return False
    return True


# ---------- yt-dlp ----------

def base_opts() -> dict:
    return {
        "quiet": True,
        "no_warnings": True,
        "noprogress": True,
        "noplaylist": True,
        "logger": _SilentLogger(),
        # Extractor generik dimatikan: ia bisa mengikuti URL apa pun (risiko SSRF).
        "allowed_extractors": ["default", "-generic"],
        "socket_timeout": 20,
    }


class _SilentLogger:
    """yt-dlp menulis URL di pesannya; semua dibuang agar link tidak masuk log."""

    def debug(self, msg):  # noqa: D401
        pass

    info = warning = error = debug


def probe(url: str) -> dict:
    import yt_dlp

    try:
        with yt_dlp.YoutubeDL(base_opts()) as ydl:
            info = ydl.extract_info(url, download=False)
    except yt_dlp.utils.UnsupportedError as exc:
        raise Unsupported() from exc
    if info.get("_type") == "playlist":
        entries = [e for e in info.get("entries") or [] if e]
        if not entries:
            raise Unsupported()
        info = entries[0]
    return info


def format_for(mode: str, quality: str) -> str:
    if mode == "audio":
        return "bestaudio/best"
    limit = "" if quality == "max" else f"[height<={quality}]"
    if mode == "mute":
        return f"bestvideo{limit}/best{limit}" if limit else "bestvideo/best"
    return f"bestvideo{limit}+bestaudio/best{limit}/best"


def download(job: Job, workdir: str) -> str:
    import yt_dlp

    opts = base_opts() | {
        "format": format_for(job.mode, job.quality),
        "outtmpl": os.path.join(workdir, "media.%(ext)s"),
        "max_filesize": MAX_FILESIZE,
    }
    if job.mode == "audio":
        if job.audio_format != "best":
            codec = "vorbis" if job.audio_format == "ogg" else job.audio_format
            opts["postprocessors"] = [{"key": "FFmpegExtractAudio", "preferredcodec": codec, "preferredquality": job.audio_bitrate}]
    else:
        opts["merge_output_format"] = "mp4"
        if job.mode == "mute":
            opts["postprocessor_args"] = {"merger": ["-an"]}
    with yt_dlp.YoutubeDL(opts) as ydl:
        ydl.download([job.url])
    files = [f for f in os.listdir(workdir) if not f.endswith((".part", ".ytdl"))]
    if not files:
        raise RuntimeError("no output")
    return os.path.join(workdir, files[0])


# ---------- nama file ----------

_UNSAFE = re.compile(r'[\\/:*?"<>|\x00-\x1f]+')


def make_filename(title: str, body: ResolveBody) -> str:
    clean = _UNSAFE.sub(" ", title).strip()[:120] or "media"
    if body.mode == "audio":
        ext = "m4a" if body.audioFormat == "best" else body.audioFormat
        return f"{clean}.{ext}"
    label = "" if body.quality == "max" else f" ({body.quality}p)"
    return f"{clean}{label}.mp4"


# ---------- rute ----------

def _sweep() -> None:
    now = time.monotonic()
    for token, job in list(TOKENS.items()):
        if now - job.created > TOKEN_TTL:
            TOKENS.pop(token, None)


@app.get("/health")
def health() -> dict:
    return {"ok": True}


@app.post("/resolve")
async def resolve(body: ResolveBody, authorization: Optional[str] = Header(default=None)):
    check_key(authorization)
    _sweep()
    if not await asyncio.to_thread(is_public_url, body.url):
        return error("link.invalid")
    try:
        info = await asyncio.to_thread(probe, body.url)
    except Unsupported:
        return error("link.unsupported")
    except Exception:  # noqa: BLE001
        return error("fetch.fail")
    duration = info.get("duration") or 0
    if duration > DURATION_LIMIT:
        return error("content.too_long", {"limit": DURATION_LIMIT})
    if info.get("is_live"):
        return error("content.video.live")

    token = secrets.token_urlsafe(24)
    TOKENS[token] = Job(
        url=body.url,
        mode=body.mode,
        quality=body.quality,
        audio_format=body.audioFormat,
        audio_bitrate=body.audioBitrate,
        filename=make_filename(str(info.get("title") or "media"), body),
    )
    return {"status": "tunnel", "url": f"file/{token}", "filename": TOKENS[token].filename}


@app.get("/file/{token}")
async def file(token: str):
    _sweep()
    job = TOKENS.pop(token, None)
    if job is None:
        raise HTTPException(status_code=404, detail="expired")
    workdir = tempfile.mkdtemp(prefix="mr-")
    cleanup = BackgroundTask(shutil.rmtree, workdir, ignore_errors=True)
    try:
        async with SLOTS:
            path = await asyncio.to_thread(download, job, workdir)
    except Exception:  # noqa: BLE001
        shutil.rmtree(workdir, ignore_errors=True)
        raise HTTPException(status_code=502, detail="download failed")
    return FileResponse(path, filename=job.filename, background=cleanup, headers={"Cache-Control": "no-store"})
