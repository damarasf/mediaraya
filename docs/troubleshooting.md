# Pemecahan masalah

## Footer menampilkan "Mesin tidak terjangkau"

- Buka `https://engine.domainanda.com/` di browser. Harus muncul JSON berisi `cobalt`.
- Pastikan `COBALT_API_URLS` di situs diakhiri `/` dan memakai `https://`.
- Di VPS: `docker compose ps` dan `docker compose logs cobalt caddy`.
- Sertifikat HTTPS gagal dibuat biasanya karena DNS belum mengarah ke VPS atau
  port 80/443 tertutup.

## Semua link gagal dengan "Mesin belum dikonfigurasi"

Kode cobalt `auth.*`. Periksa:

- `COBALT_API_KEY` di situs sama persis dengan kunci di `engine/keys.json`.
- `keys.json` berformat JSON valid dan kuncinya UUIDv4.
- `userAgents` di `keys.json` masih `Mediaraya/*` (server Mediaraya mengirim user
  agent `Mediaraya/1.0`).
- Setelah mengubah `keys.json`, jalankan `docker compose restart cobalt`.

## Link YouTube gagal, layanan lain lancar

YouTube sering memblokir IP datacenter. Lihat bagian
[YouTube dan IP datacenter](deploy-engine.md#youtube-dan-ip-datacenter): pasang
yt-session-generator, cookie akun cadangan, proxy keluar, atau rotasi IPv6.

## Instagram, X, atau Reddit gagal untuk post publik

Beberapa layanan membatasi akses tanpa login dari IP datacenter. Isi entri layanan
itu di `cookies.json` (pakai akun cadangan) dan aktifkan `COOKIE_PATH`.

## "Terlalu banyak permintaan"

- Pengguna terkena batas `RATE_LIMIT_MAX` per `RATE_LIMIT_WINDOW`. Naikkan bila wajar.
- Unduhan massal otomatis menunggu dan mencoba lagi satu kali saat terkena batas.
- Batas unduhan di mesin diatur terpisah lewat `TUNNEL_RATELIMIT_MAX`.

## Unduhan berhenti atau link kedaluwarsa

Link tunnel berlaku 90 detik (`TUNNEL_LIFESPAN`). Tekan **Unduh** sekali lagi untuk
link baru. Untuk file besar di koneksi lambat, naikkan `TUNNEL_LIFESPAN` di mesin.

## "Butuh pemrosesan di perangkat"

Cobalt membalas `local-processing` untuk media yang harus digabung di browser.
Mediaraya selalu meminta `localProcessing: "disabled"`; bila pesan ini tetap muncul,
pastikan `FORCE_LOCAL_PROCESSING` di mesin bernilai `never`.

## Carousel: "Unduh semua" hanya mengunduh sebagian

Browser memblokir banyak unduhan beruntun dari domain lain. Setel
`COBALT_ALWAYS_PROXY=1` agar semua item lewat tunnel mesin, lalu izinkan
"unduhan otomatis berganda" bila browser menanyakannya.

## Tombol "Tempel" tidak bekerja

Browser hanya mengizinkan baca clipboard di HTTPS dan setelah izin pengguna. Di luar
kolom isian, tekan Ctrl+V (atau Cmd+V) di mana saja pada halaman Unduh.

## "Bagikan ke Mediaraya" tidak muncul di menu berbagi

Share Target hanya tersedia setelah Mediaraya **dipasang** sebagai aplikasi (Chrome
Android: menu ⋮, lalu **Instal aplikasi**). iOS belum mendukung Web Share Target.

## Perubahan tidak muncul setelah deploy

Service worker menyimpan kerangka halaman untuk mode offline, tetapi halaman selalu
diambil dari jaringan lebih dulu. Muat ulang sekali, atau tutup lalu buka lagi
aplikasi yang terpasang.

## Pengembangan lokal tanpa mesin sungguhan

```bash
pnpm mock:cobalt
```

Mesin tiruan berjalan di port 9100. Kata kunci di link mengatur responsnya:
`private` (konten privat), `toolong` (terlalu panjang), `unsupported`,
`picker` (carousel), `slow` (jeda 1,5 detik). Selain itu, mesin tiruan mengembalikan
file contoh.
