import id from "./id";
import en from "./en";

export const locales = ["id", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "id";
export const LOCALE_COOKIE = "mr_lang";

export type Dictionary = typeof id;

const dictionaries: Record<Locale, Dictionary> = { id, en };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Ganti placeholder {nama} dengan nilai. */
export function format(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/** Teks berbilang: bentuk tunggal dipakai untuk tepat satu, bentuk jamak untuk sisanya. */
export type Plural = { one: string; other: string };

/** Pilih bentuk tunggal atau jamak sesuai `count`, lalu isi placeholder-nya. */
export function formatCount(forms: Plural, count: number, values: Record<string, string | number> = {}): string {
  return format(count === 1 ? forms.one : forms.other, { ...values, count });
}

/** Pilih locale dari cookie, lalu header Accept-Language, lalu bawaan. */
export function pickLocale(cookieValue: string | undefined, acceptLanguage: string | null): Locale {
  if (isLocale(cookieValue)) return cookieValue;
  if (acceptLanguage) {
    const ranked = acceptLanguage
      .split(",")
      .map((part) => {
        const [tag, q] = part.trim().split(";q=");
        return { lang: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
      })
      .filter((x) => !Number.isNaN(x.q))
      .sort((a, b) => b.q - a.q);
    for (const { lang } of ranked) {
      if (isLocale(lang)) return lang;
    }
  }
  return defaultLocale;
}
