import { describe, expect, it, vi } from "vitest";
import { createResolveHandler, type ResolveDeps } from "@/lib/server/resolve-handler";

const ok = async () => ({ ok: true, remaining: 10, retryAfter: 0 });

function deps(overrides: Partial<ResolveDeps> = {}): ResolveDeps {
  return {
    engines: ["https://e1.x/"],
    apiKey: "k",
    limiter: { check: ok },
    turnstileSecret: undefined,
    verifyTurnstile: vi.fn(async () => true),
    resolve: vi.fn(async () => ({ kind: "file", via: "redirect", url: "https://cdn.x/v.mp4", filename: "v.mp4" }) as const),
    ...overrides,
  };
}

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/resolve", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.9", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

describe("resolve handler", () => {
  it("rejects a non-JSON body with 400 invalid_body", async () => {
    const res = await createResolveHandler(deps())(post("{nope"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ kind: "error", code: "invalid_body" });
  });

  it("rejects bad option values with 400 invalid_body", async () => {
    const res = await createResolveHandler(deps())(post({ url: "https://youtu.be/x", videoQuality: "999" }));
    expect(res.status).toBe(400);
  });

  it("rejects internal URLs with 400 invalid_url and never calls the engine", async () => {
    const d = deps();
    const res = await createResolveHandler(d)(post({ url: "http://169.254.169.254/" }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ kind: "error", code: "invalid_url" });
    expect(d.resolve).not.toHaveBeenCalled();
  });

  it("returns 429 with Retry-After when the limiter blocks", async () => {
    const res = await createResolveHandler(deps({ limiter: { check: async () => ({ ok: false, remaining: 0, retryAfter: 17 }) } }))(
      post({ url: "https://youtu.be/x" }),
    );
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("17");
    expect(await res.json()).toEqual({ kind: "error", code: "rate_limited", retryAfter: 17 });
  });

  it("requires a valid Turnstile token when a secret is configured", async () => {
    const verifyTurnstile = vi.fn(async () => false);
    const res = await createResolveHandler(deps({ turnstileSecret: "s", verifyTurnstile }))(post({ url: "https://youtu.be/x" }));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ kind: "error", code: "turnstile_failed" });
  });

  it("passes defaults to the engine and returns the result", async () => {
    const d = deps();
    const res = await createResolveHandler(d)(post({ url: "  lihat https://youtu.be/x  " }));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ kind: "file", via: "redirect", url: "https://cdn.x/v.mp4", filename: "v.mp4" });
    expect(d.resolve).toHaveBeenCalledWith(
      "https://youtu.be/x",
      { mode: "auto", videoQuality: "1080", audioFormat: "mp3", audioBitrate: "128", filenameStyle: "basic" },
      { engines: ["https://e1.x/"], apiKey: "k", alwaysProxy: false },
    );
  });

  it("returns 502 when the engine is unreachable", async () => {
    const res = await createResolveHandler(deps({ resolve: async () => ({ kind: "error", code: "engine_unreachable" }) }))(
      post({ url: "https://youtu.be/x" }),
    );
    expect(res.status).toBe(502);
  });

  it("never logs the user's URL", async () => {
    const spies = (["log", "info", "warn", "error", "debug"] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => {}));
    await createResolveHandler(deps({ resolve: async () => { throw new Error("boom https://secret.example/v"); } }))(
      post({ url: "https://secret.example/v" }),
    );
    for (const spy of spies) {
      for (const call of spy.mock.calls) expect(JSON.stringify(call)).not.toContain("secret.example");
      spy.mockRestore();
    }
  });
});
