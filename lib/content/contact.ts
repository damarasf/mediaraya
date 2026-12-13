export type ContactLink = { kind: "instagram" | "email"; href: string; text: string };

const HANDLE = /^[A-Za-z0-9._]{1,30}$/;
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

/** Ambil nama akun dari "nama", "@nama", atau URL profil instagram.com. */
function instagramHandle(raw: string): string | undefined {
  let value = raw.trim();
  const url = value.match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([^/?#]+)/i);
  if (url) value = url[1];
  value = value.replace(/^@/, "");
  return HANDLE.test(value) ? value : undefined;
}

/**
 * Kontak pengelola situs dari variabel lingkungan. Nilai yang tidak valid diabaikan
 * supaya isi env tidak bisa menyisipkan tautan sembarang.
 */
export function contactLinks(env: { email?: string; instagram?: string }): ContactLink[] {
  const links: ContactLink[] = [];
  const handle = env.instagram ? instagramHandle(env.instagram) : undefined;
  if (handle) links.push({ kind: "instagram", href: `https://www.instagram.com/${handle}/`, text: `@${handle}` });
  const email = env.email?.trim();
  if (email && EMAIL.test(email)) links.push({ kind: "email", href: `mailto:${email}`, text: email });
  return links;
}

/** Kontak dari env situs (dibaca saat build karena berawalan NEXT_PUBLIC_). */
export function siteContactLinks(): ContactLink[] {
  return contactLinks({
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
    instagram: process.env.NEXT_PUBLIC_CONTACT_INSTAGRAM,
  });
}

export type ContactSection = { label: string; links: ContactLink[]; fallback: string };

/** Bagian Kontak untuk halaman Tentang dan Hak cipta. */
export function contactSection(lang: "id" | "en"): ContactSection {
  return {
    label: lang === "en" ? "Contact" : "Kontak",
    links: siteContactLinks(),
    fallback: lang === "en" ? "The site owner has not listed a contact yet." : "Pengelola situs ini belum mencantumkan kontak.",
  };
}
