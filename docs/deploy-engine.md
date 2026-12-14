# Deploy mesin (cobalt) di VPS

Mediaraya tidak mengunduh media sendiri. Pekerjaan itu dilakukan oleh
[cobalt](https://github.com/imputnet/cobalt), yang berjalan terpisah dari situs.
Panduan ini memakai image resmi `ghcr.io/imputnet/cobalt:11` **tanpa modifikasi**.

> Lisensi: cobalt berlisensi AGPL-3.0. Selama Anda memakai image resmi apa adanya,
> cukup cantumkan atribusi (sudah ada di halaman Tentang). **Jika Anda mengubah kode
> cobalt dan menjalankannya untuk publik, Anda wajib membuka kode sumber hasil
> perubahan itu kepada pengguna** sesuai AGPL-3.0.

## Kebutuhan

- VPS Linux dengan Docker dan Docker Compose (1 vCPU dan 1 GB RAM cukup untuk mulai).
- Domain atau subdomain untuk mesin, misalnya `engine.domainanda.com`, dengan
  record DNS A/AAAA ke IP VPS.
- Port 80 dan 443 terbuka (untuk sertifikat HTTPS otomatis dari Caddy).

Railway atau Fly.io juga bisa menjalankan image cobalt, tetapi Watchtower (pembaru
otomatis) butuh akses ke Docker socket sehingga hanya berfungsi di VPS. Untuk jalur
tanpa biaya, lihat [Alternatif gratis: Render](#alternatif-gratis-render). Untuk
panel Easypanel atau Coolify, ikuti [deploy-easypanel.md](deploy-easypanel.md) atau
[deploy-coolify.md](deploy-coolify.md).

Mesin tidak bisa dijalankan di Vercel. Vercel tidak menjalankan image Docker, dan
kebijakan penggunaannya melarang proxy maupun hosting media, padahal tunnel cobalt
mengalirkan file media lewat servernya.

## Langkah

1. Salin folder `engine/` (dan `fallback/` bila ingin mesin cadangan) ke VPS.
2. Buat file rahasia dari contohnya:

   ```bash
   cd engine
   cp .env.example .env
   cp keys.example.json keys.json
   ```

3. Isi `.env`:
   - `ENGINE_DOMAIN`: domain mesin tanpa `https://`.
   - `FRONTEND_URL`: URL situs Mediaraya, misalnya `https://mediaraya.domainanda.com`.
     Dipakai untuk `CORS_URL`, sehingga mesin hanya menerima permintaan browser dari
     domain itu (`CORS_WILDCARD=0`).
4. Buat API key baru (UUIDv4) dan ganti kunci contoh di `keys.json`:

   ```bash
   python3 -c "import uuid; print(uuid.uuid4())"
   ```

   Kunci yang sama dipasang di situs sebagai `COBALT_API_KEY`. Entri contoh memakai
   `"limit": "unlimited"` karena semua permintaan datang dari server situs;
   pembatasan per pengguna dilakukan Mediaraya di `/api/resolve`. `userAgents`
   dibatasi ke `Mediaraya/*`, jadi kunci yang bocor tidak bisa dipakai klien lain
   dengan user agent berbeda.
5. Jalankan:

   ```bash
   docker compose up -d
   docker compose logs -f cobalt
   ```

6. Uji dari mesin Anda:

   ```bash
   curl https://engine.domainanda.com/
   ```

   Respons JSON berisi `cobalt.version` dan daftar `services` berarti mesin siap.

## Yang sudah diatur di `docker-compose.yml`

| Variabel | Nilai | Alasan |
|---|---|---|
| `API_URL` | `https://${ENGINE_DOMAIN}/` | Wajib benar, dipakai untuk membuat link tunnel unduhan |
| `API_AUTH_REQUIRED` | `1` | Hanya pemegang API key yang boleh memakai mesin |
| `API_KEY_URL` | `file:///keys.json` | Lokasi daftar API key |
| `CORS_WILDCARD` / `CORS_URL` | `0` / domain frontend | CORS hanya untuk Mediaraya |
| `DURATION_LIMIT` | `10800` | Batas durasi media (detik) |
| `TUNNEL_LIFESPAN` | `90` | Umur link unduhan (detik) |
| `TUNNEL_RATELIMIT_*` | `60` / `40` | Batas unduhan tunnel per IP pengguna |
| `FORCE_LOCAL_PROCESSING` | `never` | Mediaraya selalu meminta pemrosesan di server mesin |
| `DISABLED_SERVICES` | kosong | Isi bila perlu mematikan layanan tertentu |

Caddy menangani HTTPS dan **tidak menulis log akses**, karena URL tunnel memuat
informasi tentang unduhan pengguna.

Daftar lengkap variabel ada di dokumentasi resmi:
[api-env-variables.md](https://github.com/imputnet/cobalt/blob/main/docs/api-env-variables.md)
dan [protect-an-instance.md](https://github.com/imputnet/cobalt/blob/main/docs/protect-an-instance.md).

## Alternatif gratis: Render

Paket Free Render bisa menjalankan image cobalt apa adanya, dengan alamat HTTPS tetap
(`https://<nama>.onrender.com/`). File [`render.yaml`](../render.yaml) di akar repo
sudah berisi pengaturan yang sama dengan `docker-compose.yml`, minus Caddy (HTTPS
ditangani Render) dan Watchtower.

Batasan paket Free yang perlu diterima:

- Mesin tidur setelah 15 menit tanpa permintaan dan butuh sekitar satu menit untuk
  bangun. Mediaraya menunggu jawaban mesin paling lama 20 detik, jadi permintaan
  pertama setelah sepi biasanya gagal dengan pesan mesin sibuk. Membuka halaman situs
  sudah membangunkan mesin, karena footer memeriksa status mesin. Setelah sekitar
  satu menit, unduhan berjalan normal.
- Alamat IP Render milik pusat data, jadi YouTube kemungkinan sering memblokir mesin
  (lihat bagian berikutnya). Platform lain biasanya tidak terpengaruh.
- Jam pakai dan bandwidth gratis dibatasi per bulan. Angkanya berubah sewaktu-waktu,
  jadi cek di [halaman paket Free Render](https://render.com/docs/free).

Langkah:

1. Buat API key (UUIDv4), lalu salin `engine/keys.example.json` dan ganti kunci
   contohnya dengan kunci baru:

   ```bash
   python3 -c "import uuid; print(uuid.uuid4())"
   ```

2. Push repo ke GitHub. Di dashboard Render, pilih **New → Blueprint**, sambungkan repo
   ini, lalu Render membaca `render.yaml`.
3. Render meminta dua nilai:
   - `API_URL`: alamat layanan, misalnya `https://mediaraya-engine.onrender.com/`.
     Kalau nama `mediaraya-engine` sudah dipakai orang lain, Render memberi akhiran
     acak. Isi dulu tebakan terbaik, lalu perbaiki setelah alamat aslinya terlihat
     di halaman layanan.
   - `CORS_URL`: alamat situs, misalnya `https://mediaraya.vercel.app`.
4. Buka layanan `mediaraya-engine` → **Environment** → **Secret Files**. Tambahkan
   file bernama `keys.json` berisi daftar kunci dari langkah 1. Render memasangnya di
   `/etc/secrets/keys.json`, lokasi yang sudah ditunjuk `API_KEY_URL`. Deploy pertama
   di langkah 2 boleh jadi gagal karena file ini belum ada; itu wajar.
5. Deploy ulang (**Manual Deploy → Deploy latest reference**), lalu uji:

   ```bash
   curl https://mediaraya-engine.onrender.com/
   ```

   Respons JSON berisi `cobalt.version` berarti mesin siap.
6. Di Vercel, isi `COBALT_API_URLS` dengan alamat yang sama (diakhiri `/`) dan
   `COBALT_API_KEY` dengan kunci dari langkah 1, lalu redeploy situs.

Kalau log Render menunjukkan `keys.json` tidak bisa dibaca, periksa nama Secret File
(harus persis `keys.json`) dan isinya (JSON valid). Untuk menaikkan versi mayor cobalt,
ubah tag image di `render.yaml` setelah membaca catatan rilisnya.

## YouTube dan IP datacenter

YouTube **sering memblokir IP datacenter** (VPS, cloud). Gejalanya: link YouTube
gagal dengan pesan "YouTube sedang memblokir mesin" (kode cobalt `youtube.login`,
`youtube.no_session_tokens`, atau `fetch.fail`), sementara layanan lain normal.
Ini bukan bug Mediaraya. Pilihan yang didukung cobalt, dari yang paling ringan:

1. **yt-session-generator.** Membuat `poToken` dan `visitor_data` otomatis.
   Aktifkan layanan `yt-session-generator` di `docker-compose.yml`, lalu isi
   `YOUTUBE_SESSION_SERVER: "http://yt-session-generator:8080/"` pada layanan cobalt.
   Variabel terkait: `YOUTUBE_SESSION_INNERTUBE_CLIENT` (klien innertube yang cocok
   dengan poToken).
2. **Cookie akun.** Salin `cookies.example.json` menjadi `cookies.json`, isi entri
   `youtube`, aktifkan `COOKIE_PATH: "/cookies.json"` dan baris volume `cookies.json`.
   Pakai akun cadangan, bukan akun pribadi, karena akun bisa terkena pembatasan.
3. **Proxy keluar.** Isi `HTTP_PROXY` / `HTTPS_PROXY` (dan `NO_PROXY` bila perlu)
   dengan proxy residensial. Variabel lama `API_EXTERNAL_PROXY` sudah usang.
4. **Rotasi IPv6** (`FREEBIND_CIDR`). Hanya di Linux, butuh blok IPv6 sendiri, lalu
   `API_LISTEN_ADDRESS=127.0.0.1` dan `network_mode: host`. Ikuti petunjuk
   [freebind.js](https://github.com/imputnet/freebind.js?tab=readme-ov-file#setup).

Variabel lain yang tersedia: `CUSTOM_INNERTUBE_CLIENT`, `YOUTUBE_ALLOW_BETTER_AUDIO`.
Cookie juga berlaku untuk Instagram, X, Reddit, dan Vimeo (lihat `cookies.example.json`).

## Mesin cadangan (opsional)

Folder `fallback/` berisi layanan kecil berbasis yt-dlp dan ffmpeg. Mediaraya hanya
memanggilnya bila cobalt menjawab bahwa layanan atau link tidak didukung.

1. Isi `FALLBACK_API_KEY` di `engine/.env` dengan UUID acak.
2. Jalankan dengan profil:

   ```bash
   docker compose --profile fallback up -d --build
   ```

3. Di situs, isi `FALLBACK_API_URL=https://engine.domainanda.com/fallback/` dan
   `FALLBACK_API_KEY` dengan nilai yang sama.

Mesin cadangan memakai token unduhan sekali pakai (berlaku 90 detik), mematikan
extractor generik yt-dlp, menolak alamat internal, dan tidak menulis log akses.
yt-dlp sering diperbarui; bangun ulang image secara berkala:

```bash
docker compose --profile fallback build --no-cache fallback && docker compose --profile fallback up -d
```

## Pembaruan

Watchtower memeriksa image cobalt setiap 15 menit dan memperbaruinya otomatis
(hanya kontainer berlabel `com.centurylinklabs.watchtower.scope=cobalt`).
Untuk menaikkan versi mayor (misalnya ke `:12`), ubah tag image secara manual setelah
membaca catatan rilis cobalt.
