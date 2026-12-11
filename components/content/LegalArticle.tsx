import { COBALT_REPO, type LegalDoc } from "@/lib/content/legal";

/** Ubah URL repo cobalt di teks menjadi tautan, sisanya teks biasa. */
function Paragraph({ text }: { text: string }) {
  const at = text.indexOf(COBALT_REPO);
  if (at === -1) return <p>{text}</p>;
  return (
    <p>
      {text.slice(0, at)}
      <a href={COBALT_REPO} rel="noopener noreferrer" target="_blank" className="font-medium text-accent-text underline underline-offset-4 hover:no-underline">
        github.com/imputnet/cobalt
      </a>
      {text.slice(at + COBALT_REPO.length)}
    </p>
  );
}

export function LegalArticle({ doc, contact }: { doc: LegalDoc; contact?: { label: string; email?: string; fallback: string } }) {
  return (
    <article className="mx-auto max-w-2xl px-4 pb-16 pt-8 sm:px-6 md:pt-14">
      <h1 className="text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[2.5rem]">{doc.title}</h1>
      <p className="mt-3 text-lg text-ink-2">{doc.lede}</p>
      <div className="mt-10 space-y-10">
        {doc.blocks.map((block) => (
          <section key={block.heading}>
            <h2 className="text-xl font-semibold text-ink">{block.heading}</h2>
            <div className="mt-3 space-y-3 text-ink-2 [&_p]:max-w-[65ch]">
              {block.body.map((text) => (
                <Paragraph key={text} text={text} />
              ))}
            </div>
          </section>
        ))}
        {contact ? (
          <section>
            <h2 className="text-xl font-semibold text-ink">{contact.label}</h2>
            <p className="mt-3 text-ink-2">
              {contact.email ? (
                <a href={`mailto:${contact.email}`} className="font-medium text-accent-text underline underline-offset-4 hover:no-underline">
                  {contact.email}
                </a>
              ) : (
                contact.fallback
              )}
            </p>
          </section>
        ) : null}
      </div>
    </article>
  );
}
