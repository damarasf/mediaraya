# Deploy di Easypanel (VPS berbayar)

[Easypanel](https://easypanel.io) adalah panel kontrol berbasis Docker yang dipasang
di VPS Anda sendiri. Dengan panduan ini, situs Mediaraya dan mesin cobalt berjalan di
satu VPS, dengan HTTPS otomatis dari Traefik bawaan Easypanel. File media tetap tidak
lewat situs: browser mengunduh dari layanan mesin.

Biaya utamanya adalah sewa VPS. Paket Free Easypanel mengizinkan sampai 3 proyek, dan
Mediaraya cukup satu proyek. Paket berbayar Easypanel (mulai sekitar US$14,9 per
server per bulan) menambah proyek tanpa batas, notifikasi, dan backup database. Cek
angka terbaru di [easypanel.io/pricing](https://easypanel.io/pricing).

## Kebutuhan

- VPS Ubuntu baru, akses `root`, RAM minimal 2 GB (persyaratan instalasi Easypanel).
- Port 80 dan 443 terbuka.
- Dua subdomain dengan record DNS A ke IP VPS, misalnya:
  - `mediaraya.domainanda.com` untuk situs;
  - `engine.domainanda.com` untuk mesin.
- Repo Mediaraya di GitHub.

## 1. Pasang Easypanel

Jalankan sebagai `root` di VPS:

```bash
curl -sSL https://get.easypanel.io | sh
```

Skrip ini memasang Docker bila belum ada, lalu menjalankan Easypanel. Buka
`http://IP_VPS:3000`, buat akun admin, lalu buat proyek baru bernama `mediaraya`.

## 2. Siapkan API key

Buat satu UUID acak sebagai API key:

```bash
python3 -c "import uuid; print(uuid.uuid4())"
```

Simpan nilainya. Kunci ini dipakai di mesin (dalam `keys.json`) dan di situs
(`COBALT_API_KEY`).

## 3. Layanan mesin (cobalt)

Di proyek `mediaraya`, pilih **New Service → App**, beri nama `engine`.

1. **Source**: pilih **Docker Image**, isi `ghcr.io/imputnet/cobalt:11`.
2. **Environment**: tempel, lalu ganti kedua domain:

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
3. **Storage**: tambahkan mount jenis **File** dengan path `/keys.json`. Isinya
   salinan `engine/keys.example.json` yang kunci contohnya sudah diganti dengan UUID
   dari langkah 2.
4. **Domains**: tambahkan `engine.domainanda.com` dengan HTTPS aktif dan port tujuan
   `9000`.
5. Tekan **Deploy**. Uji dari komputer Anda:

   ```bash
   curl https://engine.domainanda.com/
   ```

   Respons JSON berisi `cobalt.version` berarti mesin siap.

## 4. Layanan situs (Next.js)

Pilih **New Service → App**, beri nama `site`.

1. **Source**: pilih **GitHub**, isi repo sebagai `pemilik/mediaraya`, cabang `main`,
   dan **Build Path** `/`. Repo privat butuh token GitHub di pengaturan server
   Easypanel.
2. **Build**: pilih **Dockerfile**. Repo sudah membawa `Dockerfile` di akar.
3. **Environment**:

   ```dotenv
   COBALT_API_URLS=https://engine.domainanda.com/
   COBALT_API_KEY=uuid-dari-langkah-2
   COBALT_ALWAYS_PROXY=1
   NEXT_PUBLIC_SITE_URL=https://mediaraya.domainanda.com
   NEXT_PUBLIC_CONTACT_INSTAGRAM=
   ```

   Easypanel meneruskan variabel ini ke build sebagai build argument dan ke kontainer
   saat berjalan. Variabel `NEXT_PUBLIC_*` memang dibutuhkan saat build. Daftar lengkap
   ada di [konfigurasi.md](konfigurasi.md).
4. **Domains**: tambahkan `mediaraya.domainanda.com` dengan HTTPS aktif dan port tujuan
   `3000`.
5. Tekan **Deploy**. Build pertama makan waktu beberapa menit.
6. Opsional: aktifkan **Auto Deploy** supaya setiap push ke GitHub memicu deploy baru.

Buka situsnya. Footer harus menampilkan **Mesin aktif**, lalu coba satu link publik.

Rate limit tanpa Upstash sudah memadai di sini, karena situs berjalan sebagai satu
kontainer. Upstash baru berguna kalau replika situs ditambah.

## 5. Mesin cadangan (opsional)

Mesin cadangan berbasis yt-dlp dipakai hanya untuk link yang tidak didukung cobalt.

1. Buat subdomain ketiga, misalnya `fallback.domainanda.com`.
2. **New Service → App** bernama `fallback`. Source **GitHub** dari repo yang sama
   dengan **Build Path** `/fallback`, builder **Dockerfile**.
3. **Environment**: `FALLBACK_API_KEY` diisi UUID acak baru. Opsional: `MAX_JOBS`
   (bawaan `2`), `DURATION_LIMIT`, `TUNNEL_LIFESPAN`.
4. **Domains**: `fallback.domainanda.com`, HTTPS, port tujuan `8000`. Lalu **Deploy**.
5. Di layanan `site`, tambahkan `FALLBACK_API_URL=https://fallback.domainanda.com/` dan
   `FALLBACK_API_KEY` dengan nilai yang sama, lalu deploy ulang.

## Pembaruan dan perawatan

- **cobalt**: tidak ada Watchtower di sini. Untuk mengambil rilis terbaru dari tag
  `:11`, tekan **Deploy** lagi di layanan `engine`. Untuk naik versi mayor, ubah tag
  image setelah membaca catatan rilis cobalt.
- **Situs**: deploy ulang setelah push, atau biarkan Auto Deploy bekerja.
- **Mesin cadangan**: tekan **Force Rebuild** secara berkala supaya yt-dlp ikut
  diperbarui.
- **Privasi**: URL tunnel memuat informasi tentang unduhan pengguna. Jangan aktifkan
  log akses di proxy kalau tidak benar-benar perlu.
- **YouTube** sering memblokir IP pusat data. Pilihan solusinya ada di
  [deploy-engine.md](deploy-engine.md#youtube-dan-ip-datacenter). Untuk cookie akun,
  tambahkan mount **File** `/cookies.json` dan variabel `COOKIE_PATH=/cookies.json`.

## Masalah umum

- **Situs 502 atau tidak bisa dibuka.** Pastikan port tujuan domain situs `3000` dan
  domain mesin `9000`.
- **Mesin gagal start dengan galat API key.** Periksa mount `/keys.json`: path harus
  persis sama dan isinya JSON valid.
- **Alamat situs berubah.** Ubah `NEXT_PUBLIC_SITE_URL` di layanan `site` dan `CORS_URL`
  di layanan `engine`, lalu deploy ulang keduanya. Situs perlu build ulang karena nilai
  itu dibaca saat build.
