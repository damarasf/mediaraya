import { extractUrl, validateUrl } from "@/lib/security/url";

/**
 * Link pengguna dibawa lewat fragmen URL (#u=...). Fragmen tidak pernah dikirim
 * browser ke server, jadi link tidak masuk log akses mana pun.
 */
export function reuseHref(url: string): string {
  return `/#u=${encodeURIComponent(url)}`;
}

export function readLinkFromHash(hash: string): string | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  const value = new URLSearchParams(raw).get("u");
  return value ? value : null;
}

/** Ambil link pertama yang aman dari data Web Share Target (url, text, title). */
export function linkFromShare(fields: { url?: string | null; text?: string | null; title?: string | null }): string | null {
  for (const candidate of [fields.url, fields.text, fields.title]) {
    if (!candidate) continue;
    const url = extractUrl(candidate);
    if (!url) continue;
    const checked = validateUrl(url);
    return checked.ok ? checked.url.href : null;
  }
  return null;
}
