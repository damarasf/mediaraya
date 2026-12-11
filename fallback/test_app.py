"""Tes mesin cadangan. yt-dlp di-mock sehingga tidak ada akses internet."""
import os
import time

os.environ["FALLBACK_API_KEY"] = "test-key"

from fastapi.testclient import TestClient  # noqa: E402

import app as service  # noqa: E402

AUTH = {"Authorization": "Api-Key test-key"}
client = TestClient(service.app)


def body(**over):
    data = {"url": "https://www.example.com/watch?v=1", "mode": "auto", "quality": "1080", "audioFormat": "mp3", "audioBitrate": "128"}
    data.update(over)
    return data


_real_getaddrinfo = service.socket.getaddrinfo


def _fake_getaddrinfo(host, *args, **kwargs):
    # DNS tetap (tanpa jaringan): domain publik contoh mengarah ke IP publik.
    if host.endswith("example.com"):
        return [(2, 1, 6, "", ("93.184.215.14", 0))]
    return _real_getaddrinfo(host, *args, **kwargs)


def setup_function(_):
    service.socket.getaddrinfo = _fake_getaddrinfo
    service.TOKENS.clear()
    service.probe = lambda url: {"title": "Contoh Video", "duration": 120, "extractor_key": "Example"}


def test_requires_api_key():
    assert client.post("/resolve", json=body()).status_code == 401
    assert client.post("/resolve", json=body(), headers={"Authorization": "Api-Key salah"}).status_code == 401


def test_resolve_returns_cobalt_like_tunnel():
    res = client.post("/resolve", json=body(), headers=AUTH)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "tunnel"
    assert data["url"].startswith("file/")
    assert data["filename"] == "Contoh Video (1080p).mp4"


def test_audio_filename_uses_format():
    data = client.post("/resolve", json=body(mode="audio", audioFormat="opus"), headers=AUTH).json()
    assert data["filename"] == "Contoh Video.opus"


def test_rejects_internal_and_non_http_urls():
    for url in ["http://127.0.0.1/x", "http://localhost/x", "file:///etc/passwd", "http://10.0.0.5/v", "ftp://example.com/a"]:
        data = client.post("/resolve", json=body(url=url), headers=AUTH).json()
        assert data == {"status": "error", "error": {"code": "error.api.link.invalid"}}, url


def test_rejects_invalid_options():
    assert client.post("/resolve", json=body(mode="video"), headers=AUTH).status_code == 422
    assert client.post("/resolve", json=body(quality="999"), headers=AUTH).status_code == 422


def test_unsupported_link_maps_to_cobalt_error():
    def boom(url):
        raise service.Unsupported()

    service.probe = boom
    data = client.post("/resolve", json=body(), headers=AUTH).json()
    assert data == {"status": "error", "error": {"code": "error.api.link.unsupported"}}


def test_too_long_maps_to_cobalt_error():
    service.probe = lambda url: {"title": "Panjang", "duration": service.DURATION_LIMIT + 1}
    data = client.post("/resolve", json=body(), headers=AUTH).json()
    assert data == {"status": "error", "error": {"code": "error.api.content.too_long", "context": {"limit": service.DURATION_LIMIT}}}


def test_file_token_is_single_use_and_expires(tmp_path, monkeypatch):
    out = tmp_path / "out.mp4"
    out.write_bytes(b"media")
    monkeypatch.setattr(service, "download", lambda job, workdir: str(out))
    token = client.post("/resolve", json=body(), headers=AUTH).json()["url"].split("/")[-1]

    first = client.get(f"/file/{token}")
    assert first.status_code == 200
    assert first.content == b"media"
    assert "attachment" in first.headers["content-disposition"]
    assert client.get(f"/file/{token}").status_code == 404

    token2 = client.post("/resolve", json=body(), headers=AUTH).json()["url"].split("/")[-1]
    service.TOKENS[token2].created -= service.TOKEN_TTL + 1
    assert client.get(f"/file/{token2}").status_code == 404


def test_format_selection():
    assert service.format_for("auto", "720") == "bestvideo[height<=720]+bestaudio/best[height<=720]/best"
    assert service.format_for("mute", "max") == "bestvideo/best"
    assert service.format_for("audio", "1080") == "bestaudio/best"


def test_egress_guard_blocks_names_resolving_to_internal_addresses(monkeypatch):
    # Melindungi dari DNS rebinding: setiap resolusi nama di proses ini (termasuk milik
    # yt-dlp saat mengunduh) ditolak bila mengarah ke alamat non-publik.
    monkeypatch.setattr(service, "_system_getaddrinfo", lambda host, *a, **k: [(2, 1, 6, "", ("169.254.169.254", 0))])
    try:
        service.guarded_getaddrinfo("rebind.example.net", 443)
    except OSError:
        pass
    else:
        raise AssertionError("internal address was not blocked")
    monkeypatch.setattr(service, "_system_getaddrinfo", lambda host, *a, **k: [(2, 1, 6, "", ("93.184.215.14", 0))])
    assert service.guarded_getaddrinfo("ok.example.net", 443)[0][4][0] == "93.184.215.14"


def test_guard_is_installed_process_wide():
    import socket as real_socket

    assert service.guarded_getaddrinfo is not None
    assert service.EGRESS_GUARD_INSTALLED is True
    assert real_socket.getaddrinfo in (service.guarded_getaddrinfo, _fake_getaddrinfo)


def test_pick_output_ignores_intermediate_format_files(tmp_path):
    for name in ["media.f137.mp4", "media.f140.m4a", "media.mp4", "media.mp4.part"]:
        (tmp_path / name).write_bytes(b"x")
    assert service.pick_output(str(tmp_path)).endswith("/media.mp4")


def test_sweep_removes_stale_workdirs(tmp_path, monkeypatch):
    monkeypatch.setattr(service.tempfile, "gettempdir", lambda: str(tmp_path))
    old = tmp_path / "mr-old"
    new = tmp_path / "mr-new"
    other = tmp_path / "keep-me"
    for d in (old, new, other):
        d.mkdir()
    past = time.time() - service.WORKDIR_MAX_AGE - 5
    os.utime(old, (past, past))
    os.utime(other, (past, past))
    service.sweep_workdirs()
    assert not old.exists()
    assert new.exists() and other.exists()


def test_failed_download_leaves_no_workdir(tmp_path, monkeypatch):
    monkeypatch.setattr(service.tempfile, "tempdir", str(tmp_path))

    def boom(job, workdir):
        raise RuntimeError("yt-dlp failed")

    monkeypatch.setattr(service, "download", boom)
    token = client.post("/resolve", json=body(), headers=AUTH).json()["url"].split("/")[-1]
    assert client.get(f"/file/{token}").status_code == 502
    assert list(tmp_path.iterdir()) == []
