import ipaddr from "ipaddr.js";

export const MAX_URL_LENGTH = 2048;

export type UrlRejection = "invalid" | "protocol" | "too_long" | "credentials" | "internal";
export type UrlValidation = { ok: true; url: URL } | { ok: false; reason: UrlRejection };

const INTERNAL_SUFFIXES = [".local", ".localhost", ".lan", ".internal", ".intranet", ".home", ".corp", ".home.arpa"];

/** Ambil URL pertama dari teks bebas (misalnya teks "Bagikan" dari aplikasi). */
export function extractUrl(text: string): string | null {
  const match = /\bhttps?:\/\/[^\s<>"']+|\bwww\.[^\s<>"']+/i.exec(text);
  if (!match) return null;
  let candidate = match[0].replace(/[),.;:!?\]}>'"]+$/, "");
  if (!/^https?:\/\//i.test(candidate)) candidate = `https://${candidate}`;
  return candidate;
}

function isInternalAddress(host: string): boolean {
  const bare = host.startsWith("[") && host.endsWith("]") ? host.slice(1, -1) : host;
  if (!ipaddr.isValid(bare)) return false;
  let addr = ipaddr.parse(bare);
  if (addr.kind() === "ipv6" && (addr as ipaddr.IPv6).isIPv4MappedAddress()) {
    addr = (addr as ipaddr.IPv6).toIPv4Address();
  }
  return addr.range() !== "unicast";
}

function isIpLiteral(host: string): boolean {
  const bare = host.startsWith("[") && host.endsWith("]") ? host.slice(1, -1) : host;
  return ipaddr.isValid(bare);
}

function isInternalHostname(host: string): boolean {
  if (host === "localhost") return true;
  if (!host.includes(".")) return true;
  return INTERNAL_SUFFIXES.some((suffix) => host.endsWith(suffix));
}

/**
 * Validasi ketat sebelum link diteruskan ke mesin (cegah SSRF).
 * Parser WHATWG sudah menormalkan bentuk IPv4 desimal/heksadesimal menjadi
 * dotted-quad, jadi pemeriksaan rentang cukup dilakukan pada hostname hasil parse.
 */
export function validateUrl(raw: string): UrlValidation {
  const input = raw.trim();
  if (input.length > MAX_URL_LENGTH) return { ok: false, reason: "too_long" };

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return { ok: false, reason: "invalid" };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return { ok: false, reason: "protocol" };
  if (url.username || url.password) return { ok: false, reason: "credentials" };

  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!host) return { ok: false, reason: "invalid" };

  if (isIpLiteral(host)) {
    if (isInternalAddress(host)) return { ok: false, reason: "internal" };
  } else if (isInternalHostname(host)) {
    return { ok: false, reason: "internal" };
  }

  return { ok: true, url };
}
