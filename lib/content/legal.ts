import type { Locale } from "@/lib/i18n";

export type LegalSlug = "tentang" | "ketentuan" | "privasi" | "hak-cipta";
export type LegalBlock = { heading: string; body: string[] };
export type LegalDoc = { title: string; lede: string; blocks: LegalBlock[] };

const COBALT = "https://github.com/imputnet/cobalt";

const id: Record<LegalSlug, LegalDoc> = {
  tentang: {
    title: "Tentang Mediaraya",
    lede: "Satu pintu untuk mengunduh video dan audio dari link publik. Tidak perlu akun, dan tidak ada iklan maupun pelacak.",
    blocks: [
      {
        heading: "Cara kerjanya",
        body: [
          "Anda menempelkan link dan memilih format. Server Mediaraya memeriksa link itu, lalu meneruskannya ke mesin pengunduh. Mesin mengembalikan alamat unduhan, dan browser Anda mengambil file langsung dari mesin atau dari server platform.",
          "File media tidak pernah lewat atau tersimpan di server Mediaraya.",
        ],
      },
      {
        heading: "Mesin yang kami pakai",
        body: [
          `Mediaraya memakai cobalt, perangkat lunak sumber terbuka buatan imput, berlisensi AGPL-3.0. Kami menjalankan image resmi tanpa perubahan. Kode sumbernya ada di ${COBALT}.`,
          "Mediaraya adalah antarmuka terpisah dan tidak berafiliasi dengan proyek cobalt.",
        ],
      },
      {
        heading: "Nama platform",
        body: [
          "Nama dan ikon platform seperti YouTube atau Instagram hanya dipakai sebagai penanda link. Mediaraya tidak berafiliasi dengan platform mana pun.",
        ],
      },
    ],
  },
  ketentuan: {
    title: "Ketentuan penggunaan",
    lede: "Dengan memakai Mediaraya, Anda setuju dengan hal berikut.",
    blocks: [
      {
        heading: "Tanggung jawab Anda",
        body: [
          "Unduh hanya konten yang boleh Anda unduh: milik Anda sendiri, berlisensi bebas, atau sudah diizinkan pemiliknya.",
          "Anda bertanggung jawab penuh atas penggunaan file yang Anda unduh, termasuk kepatuhan pada ketentuan platform asal dan hukum yang berlaku di tempat Anda.",
        ],
      },
      {
        heading: "Layanan apa adanya",
        body: [
          "Mediaraya disediakan apa adanya, tanpa jaminan. Layanan bisa lambat, terbatas, atau berhenti kapan saja, misalnya saat platform asal mengubah sistemnya.",
          "Jumlah permintaan per alamat IP dibatasi agar layanan tetap adil. Pemakaian otomatis yang berlebihan dapat diblokir.",
        ],
      },
      {
        heading: "Konten pihak lain",
        body: [
          "Mediaraya tidak menghosting konten. Semua media berasal dari platform asalnya dan tetap menjadi milik pemegang haknya.",
        ],
      },
    ],
  },
  privasi: {
    title: "Privasi",
    lede: "Mediaraya tidak memakai akun, iklan, cookie pelacak, atau analitik pihak ketiga.",
    blocks: [
      {
        heading: "Saat Anda memproses link",
        body: [
          "Link dan pilihan format dikirim ke server Mediaraya, lalu diteruskan ke mesin pengunduh. Link dikirim di isi permintaan, bukan di alamat URL, dan kami tidak mencatatnya di log.",
          "Alamat IP Anda dipakai untuk membatasi jumlah permintaan. Data itu hanya disimpan selama masa pembatasan berlaku, biasanya satu menit.",
        ],
      },
      {
        heading: "Pratinjau judul dan thumbnail",
        body: [
          "Jika pratinjau aktif, link dikirim ke layanan oEmbed resmi milik platform asalnya untuk mengambil judul dan thumbnail. Thumbnail dimuat langsung dari server platform tanpa informasi referrer. Anda bisa mematikan pratinjau di Pengaturan.",
        ],
      },
      {
        heading: "Perlindungan dari bot",
        body: [
          "Jika operator mengaktifkan Cloudflare Turnstile, Cloudflare memeriksa browser Anda untuk membedakan manusia dan bot. Pemeriksaan ini tunduk pada kebijakan privasi Cloudflare.",
        ],
      },
      {
        heading: "Yang tersimpan di browser Anda",
        body: [
          "Pengaturan dan riwayat unduhan disimpan di localStorage browser Anda dan tidak pernah dikirim ke server. Pilihan bahasa disimpan di cookie mr_lang. Anda bisa menghapus riwayat dari halaman Riwayat, atau menghapus semuanya lewat pengaturan browser.",
        ],
      },
    ],
  },
  "hak-cipta": {
    title: "Laporan hak cipta",
    lede: "Untuk pemegang hak yang menemukan penyalahgunaan.",
    blocks: [
      {
        heading: "Yang perlu diketahui",
        body: [
          "Mediaraya tidak menyimpan atau menghosting media. File berasal langsung dari platform asal, jadi penghapusan konten aslinya harus diajukan ke platform tersebut.",
          "Pengelola situs ini dapat membatasi layanan atau link tertentu di mesinnya.",
        ],
      },
      {
        heading: "Cara melapor",
        body: [
          "Kirim laporan berisi link konten, bukti bahwa Anda pemegang hak atau kuasanya, dan penjelasan singkat masalahnya.",
        ],
      },
    ],
  },
};

const en: Record<LegalSlug, LegalDoc> = {
  tentang: {
    title: "About Mediaraya",
    lede: "One door for downloading video and audio from public links. You need no account, and there are no ads or trackers.",
    blocks: [
      {
        heading: "How it works",
        body: [
          "You paste a link and pick a format. The Mediaraya server checks the link and passes it to the download engine. The engine returns a download address, and your browser fetches the file directly from the engine or the platform's server.",
          "Media files never pass through or stay on the Mediaraya server.",
        ],
      },
      {
        heading: "The engine we use",
        body: [
          `Mediaraya runs on cobalt, open source software by imput, licensed under AGPL-3.0. We run the official image without changes. Its source code is at ${COBALT}.`,
          "Mediaraya is a separate interface and is not affiliated with the cobalt project.",
        ],
      },
      {
        heading: "Platform names",
        body: [
          "Platform names and icons such as YouTube or Instagram only label links. Mediaraya is not affiliated with any platform.",
        ],
      },
    ],
  },
  ketentuan: {
    title: "Terms of use",
    lede: "By using Mediaraya, you agree to the following.",
    blocks: [
      {
        heading: "Your responsibility",
        body: [
          "Only download content you are allowed to download: your own, freely licensed, or permitted by its owner.",
          "You are fully responsible for how you use downloaded files, including following the source platform's terms and the laws where you live.",
        ],
      },
      {
        heading: "Provided as is",
        body: [
          "Mediaraya is provided as is, without warranty. It may be slow, limited, or stop at any time, for example when a platform changes its systems.",
          "Requests per IP address are limited to keep things fair. Excessive automated use may be blocked.",
        ],
      },
      {
        heading: "Third-party content",
        body: ["Mediaraya hosts no content. All media comes from its source platform and belongs to its rights holders."],
      },
    ],
  },
  privasi: {
    title: "Privacy",
    lede: "Mediaraya uses no accounts, ads, tracking cookies, or third-party analytics.",
    blocks: [
      {
        heading: "When you process a link",
        body: [
          "The link and your format choices go to the Mediaraya server, which passes them to the download engine. The link travels in the request body, not the URL, and we do not write it to logs.",
          "Your IP address is used to limit the number of requests. It is kept only for the length of the limit window, usually one minute.",
        ],
      },
      {
        heading: "Title and thumbnail preview",
        body: [
          "When preview is on, the link is sent to the source platform's official oEmbed service to fetch a title and thumbnail. Thumbnails load straight from the platform with no referrer information. You can turn preview off in Settings.",
        ],
      },
      {
        heading: "Bot protection",
        body: [
          "If the operator enables Cloudflare Turnstile, Cloudflare checks your browser to tell people from bots. That check falls under Cloudflare's privacy policy.",
        ],
      },
      {
        heading: "What stays in your browser",
        body: [
          "Settings and download history live in your browser's localStorage and are never sent to the server. Your language choice is kept in the mr_lang cookie. Clear history from the History page, or everything through your browser settings.",
        ],
      },
    ],
  },
  "hak-cipta": {
    title: "Copyright reports",
    lede: "For rights holders who find misuse.",
    blocks: [
      {
        heading: "Good to know",
        body: [
          "Mediaraya stores and hosts no media. Files come straight from the source platform, so removing the original content must be requested from that platform.",
          "Whoever runs this site can restrict specific services or links on its engine.",
        ],
      },
      {
        heading: "How to report",
        body: ["Send the content link, proof that you hold the rights or act for the holder, and a short description of the problem."],
      },
    ],
  },
};

export function getLegal(locale: Locale, slug: LegalSlug): LegalDoc {
  return (locale === "en" ? en : id)[slug];
}

export const COBALT_REPO = COBALT;
