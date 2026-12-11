import type { Metadata } from "next";
import { pageLocale } from "@/lib/server/page";
import { getLegal } from "@/lib/content/legal";
import { LegalArticle } from "@/components/content/LegalArticle";

export async function generateMetadata({ params }: PageProps<"/[lang]/privasi">): Promise<Metadata> {
  const { lang } = await pageLocale(params);
  return { title: getLegal(lang, "privasi").title };
}

export default async function Page({ params }: PageProps<"/[lang]/privasi">) {
  const { lang } = await pageLocale(params);
  return <LegalArticle doc={getLegal(lang, "privasi")} />;
}
