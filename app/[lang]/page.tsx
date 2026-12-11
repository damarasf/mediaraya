import { getDictionary, isLocale } from "@/lib/i18n";
import { notFound } from "next/navigation";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 md:pt-16">
      <h1 className="text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.035em] text-ink sm:text-5xl md:text-[3.5rem]">
        {t.home.title}
      </h1>
      <p className="mt-3 max-w-[48ch] text-lg text-ink-2">{t.home.lede}</p>
      <section className="gate mt-8 p-4 sm:p-6" aria-label={t.form.label}>
        <label htmlFor="url" className="text-sm font-medium text-ink-2">
          {t.form.label}
        </label>
        <input
          id="url"
          type="url"
          inputMode="url"
          placeholder={t.form.placeholder}
          className="mt-2 h-14 w-full rounded-[var(--radius-control)] border border-line-strong bg-paper px-4 text-base text-ink placeholder:text-muted"
        />
      </section>
    </div>
  );
}
