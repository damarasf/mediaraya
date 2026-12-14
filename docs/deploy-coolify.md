# Deploy di Coolify (Coolify Cloud berbayar)

[Coolify](https://coolify.io) adalah platform deploy berbasis Docker. Panduan ini
memakai **Coolify Cloud**: panel kontrolnya dikelola tim Coolify, sedangkan situs dan
mesin berjalan di VPS milik Anda sendiri. Situs Mediaraya dan mesin cobalt dipasang di
satu VPS dengan HTTPS otomatis. File media tetap tidak lewat situs: browser mengunduh
dari layanan mesin.

Biaya Coolify Cloud mulai US$5 per bulan untuk 2 server, ditambah sewa VPS. Cek angka
terbaru di [dokumentasi Coolify Cloud](https://coolify.io/docs/start-with-cloud).

Mau tanpa biaya panel? Coolify juga bisa dipasang sendiri di VPS (lihat
[Self-hosted](#alternatif-coolify-self-hosted) di akhir). Langkah deploy-nya sama.

## Kebutuhan

- VPS Linux (Ubuntu atau Debian) dengan akses SSH sebagai `root` atau pengguna sudo.
  Untuk situs, mesin, dan build Next.js, siapkan minimal 2 GB RAM.
- Port 22 (SSH), 80, dan 443 terbuka.
- Dua subdomain dengan record DNS A ke IP VPS, misalnya:
  - `mediaraya.domainanda.com` untuk situs;
  - `engine.domainanda.com` untuk mesin.
- Repo Mediaraya di GitHub.

## 1. Sambungkan VPS ke Coolify Cloud

1. Daftar di [app.coolify.io/register](https://app.coolify.io/register) dan pilih
   langganan.
2. Ikuti onboarding: tambahkan kunci SSH, daftarkan VPS, lalu biarkan Coolify memvalidasi
   server dan memasang Docker.
3. Buat proyek baru bernama `mediaraya`.

## 2. Siapkan API key

Buat satu UUID acak sebagai API key:

```bash
python3 -c "import uuid; print(uuid.uuid4())"
```

Simpan nilainya. Kunci ini dipakai di mesin (dalam `keys.json`) dan di situs
(`COBALT_API_KEY`).

## 3. Layanan mesin (cobalt)

Di proyek `mediaraya`, pilih **+ New → Docker Image**, lalu pilih VPS Anda.

1. **Image Name**: `ghcr.io/imputnet/cobalt:11`.
2. **Ports Exposes**: `9000`.
3. **Domains**: `https://engine.domainanda.com`. Awalan `https://` membuat Coolify
   memasang sertifikat otomatis.
4. **Environment Variables**: tambahkan, lalu ganti kedua domain:

   ```dotenv
   API_URL=https://engine.domainanda.com/
   API_AUTH_REQUIRED=1
   API_KEY_URL=file:///keys.json
   CORS_WILDCARD=0
   CORS_URL=https://mediaraya.domainanda.com
   DURATION_LIMIT=10800
   TUNNEL_LIFESPAN=90
   TUNNEL_RATELIMIT_WINDOW=60
   TUNNEL_RATELIMIT_MAX=40
   FORCE_LOCAL_PROCESSING=never
   ```

   Penjelasan tiap variabel ada di [deploy-engine.md](deploy-engine.md).
5. **Persistent Storage**: pilih **Add → File Mount**, **Destination Path** `/keys.json`.
   Isinya salinan `engine/keys.example.json` yang kunci contohnya sudah diganti dengan
   UUID dari langkah 2.
6. Tekan **Deploy**, lalu uji dari komputer Anda:

   ```bash
   curl https://engine.domainanda.com/
   ```

   Respons JSON berisi `cobalt.version` berarti mesin siap.

## 4. Layanan situs (Next.js)

Pilih **+ New → Public Repository** (atau **Private Repository** lewat GitHub App untuk
repo privat), pilih VPS Anda, lalu tempel URL repo.

1. Pilih **Check Repository**. Set **Build pack** ke **Dockerfile**, karena repo sudah
   membawa `Dockerfile` di akar. **Ports Exposes**: `3000`.
2. **Domains**: `https://mediaraya.domainanda.com`.
3. **Environment Variables**:

   ```dotenv
   COBALT_API_URLS=https://engine.domainanda.com/
   COBALT_API_KEY=uuid-dari-langkah-2
   COBALT_ALWAYS_PROXY=1
   NEXT_PUBLIC_SITE_URL=https://mediaraya.domainanda.com
   NEXT_PUBLIC_CONTACT_INSTAGRAM=
   ```

   Variabel `NEXT_PUBLIC_*` harus tersedia saat build, dan itu bawaan Coolify untuk
   variabel baru. Untuk `COBALT_API_KEY` dan rahasia lain, ubah **Build time** menjadi
   **Not available during build**, karena hanya dibaca saat situs berjalan. Daftar
   lengkap variabel ada di [konfigurasi.md](konfigurasi.md).
4. Tekan **Deploy**. Build pertama makan waktu beberapa menit.
5. Opsional: aktifkan auto deploy supaya setiap push ke GitHub memicu deploy baru.
   Repo publik butuh webhook manual; repo lewat GitHub App mendapatkannya otomatis.
   Lihat [dokumentasi auto deploy Coolify](https://coolify.io/docs/applications/sources/github/auto-deploy).

Buka situsnya. Footer harus menampilkan **Mesin aktif**, lalu coba satu link publik.

Rate limit tanpa Upstash sudah memadai di sini, karena situs berjalan sebagai satu
kontainer. Upstash baru berguna kalau replika situs ditambah.

## 5. Mesin cadangan (opsional)

Mesin cadangan berbasis yt-dlp dipakai hanya untuk link yang tidak didukung cobalt.

1. Buat subdomain ketiga, misalnya `fallback.domainanda.com`.
2. **+ New → Public Repository** dari repo yang sama. **Build pack** Dockerfile,
   **Base Directory** `/fallback`, **Ports Exposes** `8000`.
3. **Domains**: `https://fallback.domainanda.com`.
4. **Environment Variables**: `FALLBACK_API_KEY` diisi UUID acak baru. Opsional:
   `MAX_JOBS` (bawaan `2`), `DURATION_LIMIT`, `TUNNEL_LIFESPAN`. Lalu **Deploy**.
5. Di layanan situs, tambahkan `FALLBACK_API_URL=https://fallback.domainanda.com/` dan
   `FALLBACK_API_KEY` dengan nilai yang sama, lalu deploy ulang.

## Pembaruan dan perawatan

- **cobalt**: tidak ada Watchtower di sini. Untuk mengambil rilis terbaru dari tag
  `:11`, deploy ulang layanan mesin. Untuk naik versi mayor, ubah tag image setelah
  membaca catatan rilis cobalt.
- **Situs**: deploy ulang setelah push, atau pakai auto deploy.
- **Mesin cadangan**: deploy ulang secara berkala supaya yt-dlp ikut diperbarui.
- **Server**: Coolify Cloud hanya mengurus panelnya. Pembaruan OS, firewall, dan backup
  VPS tetap tanggung jawab Anda.
- **Privasi**: URL tunnel memuat informasi tentang unduhan pengguna. Jangan aktifkan
  log akses di proxy kalau tidak benar-benar perlu.
- **YouTube** sering memblokir IP pusat data. Pilihan solusinya ada di
  [deploy-engine.md](deploy-engine.md#youtube-dan-ip-datacenter). Untuk cookie akun,
  tambahkan **File Mount** `/cookies.json` dan variabel `COOKIE_PATH=/cookies.json`.

## Alternatif: Coolify self-hosted

Coolify bisa dipasang sendiri tanpa biaya lisensi. Kebutuhan minimalnya 2 core CPU,
2 GB RAM, dan 10 GB disk, di luar kebutuhan situs dan mesin. Jalankan sebagai `root` di
VPS:

```bash
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
```

Buka `http://IP_VPS:8000`, buat akun admin, lalu ikuti langkah 2 sampai 5 di atas dengan
server **localhost**. Pembaruan dan backup panelnya jadi tanggung jawab Anda.

## Masalah umum

- **Situs 502 atau tidak bisa dibuka.** Pastikan **Ports Exposes** situs `3000` dan
  mesin `9000`.
- **Mesin gagal start dengan galat API key.** Periksa File Mount `/keys.json`:
  **Destination Path** harus persis sama dan isinya JSON valid.
- **Alamat situs berubah.** Ubah `NEXT_PUBLIC_SITE_URL` di layanan situs dan `CORS_URL`
  di layanan mesin, lalu deploy ulang keduanya. Situs perlu build ulang karena nilai itu
  dibaca saat build.
