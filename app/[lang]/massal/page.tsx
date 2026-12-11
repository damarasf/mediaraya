import type { Metadata } from "next";
import { pageLocale } from "@/lib/server/page";
import { PageIntro } from "@/components/content/PageIntro";
import { BulkQueue } from "@/components/bulk/BulkQueue";

export async function generateMetadata({ params }: PageProps<"/[lang]/massal">): Promise<Metadata> {
  const { t } = await pageLocale(params);
  return { title: t.bulk.title };
}

export default async function BulkPage({ params }: PageProps<"/[lang]/massal">) {
  const { t } = await pageLocale(params);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6 md:pt-14">
      <PageIntro title={t.bulk.title} lede={t.bulk.lede} />
      <BulkQueue />
    </div>
  );
}
