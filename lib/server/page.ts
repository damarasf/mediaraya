import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Dictionary, type Locale } from "@/lib/i18n";

/** Ambil locale dan kamus untuk halaman di bawah app/[lang]. */
export async function pageLocale(params: Promise<{ lang: string }>): Promise<{ lang: Locale; t: Dictionary }> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return { lang, t: getDictionary(lang) };
}
