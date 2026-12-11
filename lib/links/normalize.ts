import { extractUrl } from "@/lib/security/url";

const TRACKING_PARAMS = new Set([
  "si", "igsh", "igshid", "fbclid", "gclid", "feature", "pp", "ref", "ref_src", "ref_url",
  "s", "share_id", "mibextid", "rdt", "_t", "_r", "is_from_webapp", "sender_device",
]);

/** Bentuk kanonik untuk deduplikasi. Bukan URL yang dikirim ke mesin. */
export function normalizeLink(input: string): string {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return input;
  }

  let host = url.hostname.toLowerCase().replace(/^(www|m|mobile)\./, "");
  let path = url.pathname;
  const params = new URLSearchParams();

  if (host === "youtu.be") {
    params.set("v", path.slice(1).split("/")[0]);
    host = "youtube.com";
    path = "/watch";
  }

  url.searchParams.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower.startsWith("utm_") || TRACKING_PARAMS.has(lower)) return;
    if (!params.has(key)) params.append(key, value);
  });

  path = path.replace(/\/+$/, "") || "";
  const query = params.toString();
  return `${url.protocol}//${host}${path}${query ? `?${query}` : ""}`;
}

export type DedupeResult = { links: string[]; duplicates: number; invalid: number };

/** Ambil link dari tiap baris, buang duplikat (berdasarkan bentuk kanonik). */
export function dedupeLinks(lines: string[]): DedupeResult {
  const seen = new Set<string>();
  const links: string[] = [];
  let duplicates = 0;
  let invalid = 0;

  for (const line of lines) {
    if (!line.trim()) continue;
    const url = extractUrl(line);
    if (!url) {
      invalid += 1;
      continue;
    }
    const key = normalizeLink(url);
    if (seen.has(key)) {
      duplicates += 1;
      continue;
    }
    seen.add(key);
    links.push(url);
  }

  return { links, duplicates, invalid };
}
