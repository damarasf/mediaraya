"use client";

import { useI18n } from "@/lib/client/i18n";
import { useEngineInfo } from "@/lib/client/engine-info";
import { platformLabel } from "@/lib/platforms";
import { PlatformIcon } from "./PlatformIcon";

export function ServiceList() {
  const { t } = useI18n();
  const { info, loading } = useEngineInfo();
  const services = [...(info?.services ?? [])].sort((a, b) => platformLabel(a).localeCompare(platformLabel(b)));

  return (
    <section aria-labelledby="layanan" className="mt-16">
      <h2 id="layanan" className="text-2xl font-semibold tracking-[-0.02em] text-ink">
        {t.services.title}
      </h2>
      <p className="mt-1 max-w-[60ch] text-ink-2">{t.services.note}</p>
      {loading ? (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label={t.services.loading}>
          {Array.from({ length: 12 }, (_, i) => (
            <li key={i} className="skeleton h-11 w-28 rounded-full" />
          ))}
        </ul>
      ) : services.length ? (
        <ul className="mt-5 flex flex-wrap gap-2">
          {services.map((id) => (
            <li
              key={id}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-panel px-4 text-[0.95rem] text-ink"
            >
              <PlatformIcon id={id} size={18} className="text-ink-2" />
              {platformLabel(id)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-muted">{t.services.unavailable}</p>
      )}
    </section>
  );
}
