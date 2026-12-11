export function PageIntro({ title, lede, children }: { title: string; lede?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[2.5rem]">{title}</h1>
        {lede ? <p className="mt-2 max-w-[60ch] text-ink-2">{lede}</p> : null}
      </div>
      {children}
    </div>
  );
}
