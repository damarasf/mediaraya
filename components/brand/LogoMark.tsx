import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement> & {
  /** Naikkan angka ini untuk memutar animasi panah turun satu kali. */
  dropKey?: number;
};

/**
 * Ikon Mediaraya: gerbang melengkung dengan panah turun di dalamnya.
 * Gerbang memakai currentColor, panah memakai warna aksen.
 */
export function LogoMark({ dropKey = 0, className, ...rest }: Props) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      <path
        d="M7 27V14.5a9 9 0 0 1 18 0V27"
        stroke="currentColor"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4 27h24" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" />
      <g key={dropKey} className={dropKey > 0 ? "mr-drop" : undefined} style={{ color: "var(--color-accent)" }}>
        <path d="M16 11v11" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" />
        <path
          d="M11.75 18 16 22.25 20.25 18"
          stroke="currentColor"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
