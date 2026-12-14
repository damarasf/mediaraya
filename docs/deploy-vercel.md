# Deploy situs di Vercel (gratis)

Panduan ini memasang situs Mediaraya di paket **Hobby** Vercel, yang gratis. Vercel
hanya menjalankan situsnya. Mesin unduh (cobalt) harus berjalan di tempat lain, karena
Vercel tidak menjalankan image Docker dan kebijakan penggunaannya melarang proxy
maupun hosting media.

Pilihan mesin yang juga gratis:

- **Render Free**: lihat [deploy-engine.md](deploy-engine.md#alternatif-gratis-render).
- **Komputer sendiri + Cloudflare Tunnel**: cocok untuk uji coba, tetapi komputer harus
  menyala dan alamat tunnel cepat berganti setiap kali dijalankan ulang.

Kalau ingin situs dan mesin di satu server berbayar, pakai
[deploy-easypanel.md](deploy-easypanel.md) atau [deploy-coolify.md](deploy-coolify.md).

## Sebelum mulai

Siapkan dua nilai dari mesin:

- **Alamat mesin**, diakhiri `/`, misalnya `https://mediaraya-engine.onrender.com/`.
- **API key**, yaitu UUID yang terdaftar di `keys.json` mesin.

Tanpa mesin, situs tetap tampil, tetapi semua unduhan gagal dan footer menampilkan
status mesin mati.

## Langkah

1. Push repo ke GitHub.
2. Masuk ke [vercel.com](https://vercel.com) dengan akun GitHub dan pilih paket Hobby.
3. Pilih **Add New → Project**, pilih repo `mediaraya`, lalu **Import**. Vercel
   mengenali Next.js dan pnpm sendiri, jadi pengaturan build tidak perlu diubah.
4. Buka **Environment Variables** dan isi:

   | Nama | Isi | Wajib |
   |---|---|---|
   | `COBALT_API_URLS` | alamat mesin, diakhiri `/` | ya |
   | `COBALT_API_KEY` | UUID API key | ya |
   | `NEXT_PUBLIC_SITE_URL` | alamat situs, misalnya `https://mediaraya.vercel.app` | ya |
   | `COBALT_ALWAYS_PROXY` | `1` | disarankan |
   | `NEXT_PUBLIC_CONTACT_INSTAGRAM` | nama akun Instagram pengelola | tidak |

   Alamat situs baru pasti setelah proyek dibuat. Isi dulu tebakan dari nama proyek,
   lalu perbaiki di langkah 6 bila ternyata berbeda. Daftar lengkap variabel ada di
   [konfigurasi.md](konfigurasi.md).
5. Tekan **Deploy** dan tunggu build selesai.
6. Bandingkan alamat asli situs dengan `NEXT_PUBLIC_SITE_URL`. Kalau berbeda, perbaiki
   nilainya di **Settings → Environment Variables**, lalu buka **Deployments** dan
   pilih **Redeploy** pada deploy terakhir. Variabel `NEXT_PUBLIC_*` dibaca saat build,
   jadi perubahan baru berlaku setelah build ulang.
7. Di mesin, samakan `CORS_URL` (Render) atau `FRONTEND_URL` (VPS) dengan alamat situs.

## Cara mengecek

1. Buka situs. Footer harus menampilkan **Mesin aktif**. Mesin di Render yang sedang
   tidur butuh sekitar satu menit untuk bangun; muat ulang halaman setelahnya.
2. Tempel satu link publik dari TikTok atau Instagram dan pastikan unduhannya berjalan.

Setelah ini, setiap push ke cabang `main` otomatis memicu deploy baru.

## Tambahan gratis

- **Upstash Redis**: isi `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN` supaya
  rate limit dihitung bersama oleh semua instance Vercel. Tanpa ini, tiap instance
  menghitung sendiri dan batasnya jadi lebih longgar.
- **Cloudflare Turnstile**: isi `NEXT_PUBLIC_TURNSTILE_SITE_KEY` dan
  `TURNSTILE_SECRET_KEY` untuk menyaring bot.

Langkah keduanya ada di [konfigurasi.md](konfigurasi.md).

## Batasan paket Hobby

- Hobby hanya untuk penggunaan pribadi dan non-komersial. Situs yang menghasilkan uang,
  misalnya lewat iklan, harus memakai paket Pro.
- Kuota fungsi dan bandwidth Hobby terbatas per bulan. Mediaraya hemat kuota karena
  file media tidak lewat Vercel, tetapi pantau pemakaian di dasbor bila pengunjung
  ramai.

## Masalah umum

- **Build gagal saat instalasi pnpm.** Tambahkan variabel
  `ENABLE_EXPERIMENTAL_COREPACK` bernilai `1` supaya Vercel memakai versi pnpm dari
  `package.json`, lalu redeploy.
- **Footer menampilkan mesin mati.** Periksa `COBALT_API_URLS` (harus diakhiri `/`) dan
  `COBALT_API_KEY`, lalu buka alamat mesin di browser. Respons JSON berisi `cobalt`
  berarti mesinnya hidup dan masalahnya ada di variabel situs.
- **Unduhan gagal dengan pesan mesin sibuk tepat setelah situs dibuka.** Mesin Render
  sedang bangun. Tunggu sekitar satu menit, lalu coba lagi.

Masalah lain ada di [troubleshooting.md](troubleshooting.md).
