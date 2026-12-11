"use client";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      execute: (id: string) => void;
      reset: (id: string) => void;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
/** Pembungkus aman untuk requestResolve: kegagalan widget berarti tanpa token. */
export const turnstileToken = () => getTurnstileToken().catch(() => undefined);

let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("turnstile"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/**
 * Ambil token Turnstile sekali pakai. Tanpa NEXT_PUBLIC_TURNSTILE_SITE_KEY,
 * fungsi ini tidak memuat apa pun dan mengembalikan undefined.
 */
export async function getTurnstileToken(): Promise<string | undefined> {
  if (!SITE_KEY) return undefined;
  await loadScript();
  const ts = window.turnstile;
  if (!ts) return undefined;
  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.bottom = "16px";
  host.style.right = "16px";
  host.style.zIndex = "60";
  document.body.appendChild(host);
  try {
    return await new Promise<string>((resolve, reject) => {
      const id = ts.render(host, {
        sitekey: SITE_KEY,
        appearance: "interaction-only",
        execution: "execute",
        callback: (token: string) => resolve(token),
        "error-callback": () => reject(new Error("turnstile")),
        "expired-callback": () => reject(new Error("turnstile")),
      });
      ts.execute(id);
    });
  } finally {
    host.remove();
  }
}
