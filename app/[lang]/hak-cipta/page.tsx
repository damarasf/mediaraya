import type { Metadata } from "next";
import { pageLocale } from "@/lib/server/page";
import { getLegal } from "@/lib/content/legal";
import { LegalArticle } from "@/components/content/LegalArticle";

export async function generateMetadata({ params }: PageProps<"/[lang]/hak-cipta">): Promise<Metadata> {
  const { lang } = await pageLocale(params);
  return { title: getLegal(lang, "hak-cipta").title };
}

export default async function Page({ params }: PageProps<"/[lang]/hak-cipta">) {
  const { lang } = await pageLocale(params);
  const contact = {
    label: lang === "en" ? "Contact" : "Kontak",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || undefined,
    fallback: lang === "en" ? "The site owner has not listed a contact address yet." : "Pengelola situs ini belum mencantumkan alamat kontak.",
  };
  return <LegalArticle doc={getLegal(lang, "hak-cipta")} contact={contact} />;
}
