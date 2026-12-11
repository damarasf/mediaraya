// Satu sumber untuk ikon aplikasi (PNG manifest, apple-icon). Warna = token aksen Zamrud.
export const BRAND_ACCENT = "#00786F";
export const BRAND_ON_ACCENT = "#F4FBFA";

/** Ikon gerbang + panah. `pad` mengecilkan isi untuk zona aman ikon maskable. */
export function brandIconSvg({ pad = 0, rounded = true }: { pad?: number; rounded?: boolean } = {}): string {
  const scale = 1 - pad * 2;
  const offset = 32 * (1 - scale);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rounded ? 14 : 0}" fill="${BRAND_ACCENT}"/><g transform="translate(${offset} ${offset}) scale(${scale})" fill="none" stroke="${BRAND_ON_ACCENT}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 50V30a14 14 0 0 1 28 0v20"/><path d="M13 50h38"/><path d="M32 22v20"/><path d="M25 35l7 7 7-7"/></g></svg>`;
}

export const svgDataUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
