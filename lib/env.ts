/** Semua rahasia dibaca dari environment di sisi server. Jangan impor file ini dari komponen klien. */
export type ServerEnv = {
  engines: string[];
  apiKey?: string;
  alwaysProxy: boolean;
  rateLimitMax: number;
  rateLimitWindow: number;
  upstash?: { url: string; token: string };
  turnstileSecret?: string;
  fallbackUrl?: string;
  fallbackKey?: string;
};

const num = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
};

export function getServerEnv(env: NodeJS.ProcessEnv = process.env): ServerEnv {
  const engines = (env.COBALT_API_URLS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.endsWith("/") ? s : `${s}/`));
  return {
    engines,
    apiKey: env.COBALT_API_KEY || undefined,
    alwaysProxy: ["1", "true", "yes"].includes((env.COBALT_ALWAYS_PROXY ?? "").toLowerCase()),
    rateLimitMax: num(env.RATE_LIMIT_MAX, 20),
    rateLimitWindow: num(env.RATE_LIMIT_WINDOW, 60),
    upstash:
      env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
        ? { url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN }
        : undefined,
    turnstileSecret: env.TURNSTILE_SECRET_KEY || undefined,
    fallbackUrl: env.FALLBACK_API_URL || undefined,
    fallbackKey: env.FALLBACK_API_KEY || undefined,
  };
}
