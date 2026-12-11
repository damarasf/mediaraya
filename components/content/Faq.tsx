import { Plus } from "@phosphor-icons/react/ssr";

export function Faq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <section aria-labelledby="faq" className="mt-16">
      <h2 id="faq" className="text-2xl font-semibold tracking-[-0.02em] text-ink">
        {title}
      </h2>
      <div className="mt-4 divide-y divide-line border-y border-line">
        {items.map((item) => (
          <details key={item.q} className="group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[1.05rem] font-medium text-ink marker:hidden [&::-webkit-details-marker]:hidden">
              {item.q}
              <Plus size={20} aria-hidden="true" className="shrink-0 text-muted transition-transform duration-[var(--dur-base)] group-open:rotate-45" />
            </summary>
            <p className="max-w-[65ch] pb-4 text-ink-2">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
