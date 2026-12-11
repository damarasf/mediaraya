import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/lib/i18n";
import { DownloadPanel } from "@/components/download/DownloadPanel";
import { ServiceList } from "@/components/download/ServiceList";
import { Faq } from "@/components/content/Faq";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6 md:pt-16">
      <h1 className="max-w-[16ch] text-[2.4rem] font-semibold leading-[1.04] tracking-[-0.04em] text-ink sm:text-5xl md:text-[3.75rem]">
        {t.home.title}
      </h1>
      <p className="mt-3 max-w-[46ch] text-lg text-ink-2 md:text-xl">{t.home.lede}</p>
      <DownloadPanel />
      <ServiceList />
      <Faq title={t.faq.title} items={t.faq.items} />
    </div>
  );
}
