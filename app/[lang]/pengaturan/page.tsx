import type { Metadata } from "next";
import { pageLocale } from "@/lib/server/page";
import { PageIntro } from "@/components/content/PageIntro";
import { SettingsForm } from "@/components/settings/SettingsForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/pengaturan">): Promise<Metadata> {
  const { t } = await pageLocale(params);
  return { title: t.settings.title };
}

export default async function Page({ params }: PageProps<"/[lang]/pengaturan">) {
  const { t } = await pageLocale(params);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6 md:pt-14">
      <PageIntro title={t.settings.title} lede={t.settings.lede} />
      <SettingsForm />
    </div>
  );
}
