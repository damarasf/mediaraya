import { LogoMark } from "./LogoMark";

export function Logo({ dropKey }: { dropKey?: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-ink">
      <LogoMark dropKey={dropKey} className="h-7 w-7" />
      <span className="text-[1.15rem] font-semibold tracking-[-0.03em]">Mediaraya</span>
    </span>
  );
}
