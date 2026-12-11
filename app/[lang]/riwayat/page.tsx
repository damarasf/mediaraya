import type { Metadata } from "next";
import { pageLocale } from "@/lib/server/page";
import { PageIntro } from "@/components/content/PageIntro";
import { HistoryList } from "@/components/history/HistoryList";

export async function generateMetadata({ params }: PageProps<"/[lang]/riwayat">): Promise<Metadata> {
  const { t } = await pageLocale(params);
  return { title: t.history.title };
}

export default async function Page({ params }: PageProps<"/[lang]/riwayat">) {
  const { t } = await pageLocale(params);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6 md:pt-14">
      <PageIntro title={t.history.title} lede={t.history.lede} />
      <HistoryList />
    </div>
  );
}
