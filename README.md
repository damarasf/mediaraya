# Mediaraya

**Satu pintu, semua media.**

Mediaraya adalah situs untuk mengunduh video dan audio dari link publik YouTube
(termasuk Shorts dan Music), Instagram (termasuk carousel), TikTok, Facebook, X,
SoundCloud, Reddit, Vimeo, Pinterest, Bluesky, dan layanan lain yang didukung mesinnya.
Tidak perlu login, dan tidak ada iklan maupun pelacak.

## Fitur

- Tempel link lewat tombol **Tempel** atau Ctrl/Cmd+V di mana saja, dan platformnya terdeteksi otomatis.
- Mode **Otomatis**, **Audio saja**, **Video tanpa suara**.
- Video 144p sampai 8K (bawaan 1080p di desktop, 720p di ponsel); audio MP3, OGG, WAV,
  Opus, atau format asli, 64 sampai 320 kbps.
- Carousel dan post berisi banyak item: grid thumbnail, pilih sebagian atau semua.
- Pesan error yang jelas untuk setiap kode error mesin, dengan satu kali coba ulang
  otomatis untuk gangguan sementara.
- Daftar layanan diambil langsung dari mesin, jadi selalu sesuai kenyataan.
- Pratinjau judul dan thumbnail lewat oEmbed resmi platform (bisa dimatikan).
- Unduh massal dengan penghapusan duplikat, antrean berurutan, dan tombol untuk mengulang yang gagal.
- Riwayat lokal (bisa dihapus, ada tombol Urungkan) dan halaman pengaturan.
- Tema terang dan gelap, bahasa Indonesia dan Inggris.
- PWA yang bisa dipasang, dengan **Bagikan ke Mediaraya** (Web Share Target).
- Mesin cadangan yt-dlp opsional untuk link yang tidak didukung cobalt.

## Arsitektur

```
Browser ──(POST link)──▶ Next.js /api/resolve ──(JSON + API key)──▶ cobalt (VPS)
   │                         validasi URL, rate limit,                          │
   │                         Turnstile opsional                                 │
   │◀──────────────── alamat tunnel/redirect ◀──────────────────────────────────┘
   └──(unduh langsung)──────────────────────────────────────────────▶ cobalt / CDN platform
```

- **Frontend dan API tipis**: Next.js (App Router, TypeScript, Tailwind CSS), siap dijalankan di Vercel.
- **Mesin**: image resmi [`ghcr.io/imputnet/cobalt`](https://github.com/imputnet/cobalt)
  tanpa modifikasi, di VPS terpisah dengan Caddy untuk HTTPS.
- **File media tidak pernah lewat server situs.** `/api/resolve` hanya meneruskan JSON.

## Menjalankan secara lokal

Kebutuhan: Node.js 20 atau lebih baru, pnpm.

```bash
pnpm install
cp .env.example .env.local
```

Untuk mencoba tanpa mesin sungguhan, jalankan mesin tiruan di terminal lain dan arahkan
`.env.local` ke sana:

```bash
pnpm mock:cobalt
```

```dotenv
COBALT_API_URLS=http://localhost:9100/
COBALT_API_KEY=kunci-lokal
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Lalu:

```bash
pnpm dev
```

Buka http://localhost:3000.

### Perintah lain

| Perintah | Fungsi |
|---|---|
| `pnpm test` | Tes unit (validasi URL, pemetaan respons cobalt, rate limit, dan lainnya) |
| `pnpm test:e2e` | Tes end-to-end Playwright dengan mesin tiruan |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Pemeriksaan tipe TypeScript |
| `pnpm build` | Build produksi |

Tes mesin cadangan (Python):

```bash
cd fallback
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
pytest -q
```

## Deploy

Pilih salah satu jalur:

| Jalur | Situs | Mesin | Panduan |
|---|---|---|---|
| Gratis | Vercel Hobby | Render Free atau komputer sendiri | [docs/deploy-vercel.md](docs/deploy-vercel.md) |
| Easypanel | VPS Anda | VPS yang sama | [docs/deploy-easypanel.md](docs/deploy-easypanel.md) |
| Coolify | VPS Anda | VPS yang sama | [docs/deploy-coolify.md](docs/deploy-coolify.md) |
| VPS manual | platform Next.js mana pun | Docker Compose + Caddy | [docs/deploy-engine.md](docs/deploy-engine.md) |

Rincian mesin (API key, CORS, opsi YouTube) ada di
[docs/deploy-engine.md](docs/deploy-engine.md), dan semua variabel situs ada di
[docs/konfigurasi.md](docs/konfigurasi.md).

## Variabel lingkungan

Semua rahasia hanya disimpan di variabel lingkungan. `.env.example` dan
`engine/.env.example` hanya berisi contoh. Jangan pernah menulis nilai asli di kode,
README, atau commit.

### Situs

| Nama | Wajib | Keterangan |
|---|---|---|
| `COBALT_API_URLS` | ya | URL mesin, dipisah koma untuk failover |
| `COBALT_API_KEY` | ya | API key dari `engine/keys.json` |
| `COBALT_ALWAYS_PROXY` | tidak | `1` semua file lewat tunnel mesin (bawaan contoh) |
| `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW` | tidak | Batas per IP, bawaan 20 per 60 detik |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | disarankan | Rate limit bersama antar instance |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | tidak | Cloudflare Turnstile |
| `FALLBACK_API_URL`, `FALLBACK_API_KEY` | tidak | Mesin cadangan yt-dlp |
| `NEXT_PUBLIC_SITE_URL` | ya | URL publik situs |
| `NEXT_PUBLIC_CONTACT_INSTAGRAM` | tidak | Akun Instagram pengelola untuk kontak |
| `NEXT_PUBLIC_CONTACT_EMAIL` | tidak | Email pengelola untuk kontak |

### Mesin (`engine/.env`)

| Nama | Wajib | Keterangan |
|---|---|---|
| `ENGINE_DOMAIN` | ya | Domain mesin tanpa `https://` |
| `FRONTEND_URL` | ya | URL frontend untuk CORS |
| `DURATION_LIMIT`, `TUNNEL_LIFESPAN` | tidak | Batas durasi dan umur link |
| `TUNNEL_RATELIMIT_WINDOW`, `TUNNEL_RATELIMIT_MAX` | tidak | Batas unduhan per IP |
| `DISABLED_SERVICES` | tidak | Layanan yang dimatikan |
| `FALLBACK_API_KEY`, `FALLBACK_MAX_JOBS` | tidak | Mesin cadangan |

Penjelasan lengkap tiap variabel ada di panduan deploy masing-masing.

## Keamanan dan privasi

- Validasi URL ketat: hanya `http`/`https`, tanpa kredensial, menolak alamat internal
  (IPv4/IPv6 privat, loopback, link-local, IPv4-mapped, nama host lokal) untuk mencegah SSRF.
- Rate limit per IP di `/api/resolve`, Cloudflare Turnstile opsional.
- Mesin dilindungi API key (`API_AUTH_REQUIRED=1`) dan CORS hanya untuk domain frontend.
- Link pengguna tidak pernah ditulis ke log: dikirim lewat isi POST, dan link dari
  riwayat atau Share Target dibawa lewat fragmen URL yang tidak sampai ke server.
  Caddy dan mesin cadangan tidak menulis log akses.
- Header keamanan: CSP, `Referrer-Policy: no-referrer`, HSTS, dan lainnya.

## Pemecahan masalah

Lihat [docs/troubleshooting.md](docs/troubleshooting.md). Masalah paling umum: YouTube
memblokir IP datacenter. Solusinya (yt-session-generator, cookie, proxy, rotasi IPv6)
dijelaskan di [docs/deploy-engine.md](docs/deploy-engine.md#youtube-dan-ip-datacenter).

## Lisensi dan atribusi

Kode Mediaraya berlisensi MIT.

Mesin unduh memakai [cobalt](https://github.com/imputnet/cobalt) karya imput,
berlisensi **AGPL-3.0**, dijalankan dari image resmi tanpa perubahan. Atribusi tercantum
di halaman Tentang. **Jika Anda mengubah kode cobalt dan menjalankannya untuk publik,
AGPL-3.0 mewajibkan Anda membuka kode sumber hasil perubahan itu kepada pengguna.**

Mediaraya tidak berafiliasi dengan cobalt maupun platform mana pun. Nama dan ikon
platform hanya dipakai sebagai penanda link. Pengguna bertanggung jawab atas konten yang
mereka unduh; lihat halaman Ketentuan.
