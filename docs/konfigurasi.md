# Konfigurasi situs

Situs Mediaraya adalah aplikasi Next.js biasa: `pnpm build` lalu `pnpm start`, atau
impor repositori ke platform yang mendukung Next.js (Vercel terdeteksi otomatis,
tanpa berkas konfigurasi tambahan). Server situs hanya menjalankan antarmuka dan
beberapa rute API kecil (`/api/resolve`, `/api/services`, `/api/health`,
`/api/preview`). **File media tidak pernah lewat server situs**: browser mengunduh
langsung dari mesin. Tidak ada ffmpeg atau yt-dlp di server situs.

Siapkan mesin lebih dulu: [deploy-engine.md](deploy-engine.md). Panduan langkah demi
langkah per platform: [Vercel](deploy-vercel.md), [Easypanel](deploy-easypanel.md),
dan [Coolify](deploy-coolify.md). Untuk Easypanel, Coolify, atau server Docker lain,
repo menyertakan `Dockerfile` yang membangun situs dalam mode standalone.

## Variabel lingkungan

Semua nilai rahasia hanya diisi sebagai variabel lingkungan, tidak pernah di kode
atau README. Contohnya ada di `.env.example`.

| Nama | Wajib | Keterangan |
|---|---|---|
| `COBALT_API_URLS` | ya | URL mesin, diakhiri `/`. Boleh lebih dari satu dipisah koma; urutan = prioritas, mesin berikutnya dipakai bila yang pertama sibuk atau mati. |
| `COBALT_API_KEY` | ya | UUID yang terdaftar di `keys.json` mesin. |
| `COBALT_ALWAYS_PROXY` | tidak | `1` (disarankan): semua file lewat tunnel mesin, nama file rapi dan "unduh semua" pada carousel andal. `0`: izinkan redirect langsung ke CDN platform (hemat bandwidth mesin). |
| `RATE_LIMIT_MAX` | tidak | Permintaan per IP per jendela. Bawaan `20`. |
| `RATE_LIMIT_WINDOW` | tidak | Panjang jendela dalam detik. Bawaan `60`. |
| `UPSTASH_REDIS_REST_URL` | disarankan | Rate limit bersama antar instance server. Tanpa ini, batas disimpan di memori tiap instance. |
| `UPSTASH_REDIS_REST_TOKEN` | disarankan | Token Upstash pasangan URL di atas. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | tidak | Site key Cloudflare Turnstile. Isi bersama secret key untuk mengaktifkan. |
| `TURNSTILE_SECRET_KEY` | tidak | Secret key Turnstile. |
| `FALLBACK_API_URL` | tidak | URL mesin cadangan, misalnya `https://engine.domainanda.com/fallback/`. |
| `FALLBACK_API_KEY` | tidak | Kunci mesin cadangan. |
| `NEXT_PUBLIC_SITE_URL` | ya | URL publik situs, untuk metadata dan Open Graph. HSTS aktif bila diawali `https://`. |
| `NEXT_PUBLIC_CONTACT_INSTAGRAM` | tidak | Akun Instagram pengelola (`nama`, `@nama`, atau URL profil). Tampil di `/tentang` dan `/hak-cipta`. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | tidak | Email pengelola. Tampil di tempat yang sama. |

Variabel `NEXT_PUBLIC_*` dibaca saat build. Setelah mengubahnya, build ulang.

Setelah domain situs aktif, pastikan `FRONTEND_URL` di mesin sama persis dengan
domain itu (untuk CORS).

## Rate limit dengan Upstash

1. Buat database Redis di [upstash.com](https://upstash.com), di wilayah terdekat
   dengan server situs.
2. Salin **REST URL** dan **REST Token** ke dua variabel Upstash di atas.

Tanpa Upstash, rate limit tetap jalan, tetapi tiap instance serverless menghitung
sendiri sehingga batas efektifnya lebih longgar.

## Cloudflare Turnstile (opsional)

1. Di dasbor Cloudflare, buat widget Turnstile dengan domain situs Anda, mode
   **Managed** atau **Invisible**.
2. Isi `NEXT_PUBLIC_TURNSTILE_SITE_KEY` dan `TURNSTILE_SECRET_KEY`, lalu build ulang.

Saat aktif, tiap permintaan ke `/api/resolve` harus membawa token Turnstile yang
diverifikasi di server. Pengguna biasanya tidak melihat tantangan apa pun.

## Header keamanan

`next.config.ts` memasang Content-Security-Policy, `Referrer-Policy: no-referrer`,
`X-Content-Type-Options`, `X-Frame-Options`, `Permissions-Policy`, dan HSTS. Jika
Anda menambah layanan pihak ketiga, perbarui CSP di sana.

## Privasi log

- `/api/resolve` dan `/api/preview` menerima link di **isi** permintaan POST, bukan
  di URL, sehingga link tidak tercatat di log akses.
- Link dari riwayat dan dari Share Target dibawa lewat fragmen URL (`/#u=...`) yang
  tidak pernah dikirim browser ke server.
- Kode server tidak pernah menulis link pengguna ke log.
