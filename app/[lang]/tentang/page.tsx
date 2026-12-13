import type { Metadata } from "next";
import { pageLocale } from "@/lib/server/page";
import { getLegal } from "@/lib/content/legal";
import { LegalArticle } from "@/components/content/LegalArticle";
import { contactSection } from "@/lib/content/contact";

export async function generateMetadata({ params }: PageProps<"/[lang]/tentang">): Promise<Metadata> {
  const { lang } = await pageLocale(params);
  return { title: getLegal(lang, "tentang").title };
}

export default async function Page({ params }: PageProps<"/[lang]/tentang">) {
  const { lang } = await pageLocale(params);
  return <LegalArticle doc={getLegal(lang, "tentang")} contact={contactSection(lang)} />;
}
