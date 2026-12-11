const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** Verifikasi token Cloudflare Turnstile di sisi server. */
export async function verifyTurnstile(secret: string, token: string, ip: string, doFetch: typeof fetch = fetch): Promise<boolean> {
  const form = new URLSearchParams({ secret, response: token });
  if (ip && ip !== "unknown") form.set("remoteip", ip);
  const res = await doFetch(SITEVERIFY, { method: "POST", body: form, signal: AbortSignal.timeout(5_000) });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}
