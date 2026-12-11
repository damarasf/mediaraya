import { describe, expect, it, vi } from "vitest";
import { getServices, resolveWithEngines } from "@/lib/cobalt/client";

const opts = { mode: "auto", videoQuality: "1080", audioFormat: "mp3", audioBitrate: "128", filenameStyle: "basic" } as const;
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("resolveWithEngines", () => {
  it("sends the api key, accept, content-type and user-agent headers", async () => {
    const fetchMock = vi.fn(async () => json({ status: "redirect", url: "https://cdn.x/v.mp4", filename: "v.mp4" }));
    const result = await resolveWithEngines("https://youtu.be/x", opts, { engines: ["https://e1.x/"], apiKey: "k-1", fetch: fetchMock });
    expect(result.kind).toBe("file");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://e1.x/");
    const headers = new Headers(init.headers);
    expect(headers.get("authorization")).toBe("Api-Key k-1");
    expect(headers.get("accept")).toBe("application/json");
    expect(headers.get("content-type")).toBe("application/json");
    expect(headers.get("user-agent")).toMatch(/^Mediaraya\//);
    expect(JSON.parse(String(init.body)).localProcessing).toBe("disabled");
  });

  it("fails over when an engine throws, returns non-JSON, or is at capacity", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("ECONNREFUSED"))
      .mockResolvedValueOnce(new Response("<html>502</html>", { status: 502 }))
      .mockResolvedValueOnce(json({ status: "error", error: { code: "error.api.capacity" } }, 503))
      .mockResolvedValueOnce(json({ status: "tunnel", url: "https://e4.x/tunnel", filename: "a.mp4" }));
    const result = await resolveWithEngines("https://youtu.be/x", opts, {
      engines: ["https://e1.x/", "https://e2.x/", "https://e3.x/", "https://e4.x/"],
      fetch: fetchMock,
    });
    expect(result).toEqual({ kind: "file", via: "tunnel", url: "https://e4.x/tunnel", filename: "a.mp4" });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("does not fail over on a content error", async () => {
    const fetchMock = vi.fn(async () => json({ status: "error", error: { code: "error.api.link.invalid" } }, 400));
    const result = await resolveWithEngines("https://youtu.be/x", opts, { engines: ["https://e1.x/", "https://e2.x/"], fetch: fetchMock });
    expect(result).toEqual({ kind: "error", code: "link.invalid" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns engine_unreachable when every engine is down", async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error("down");
    });
    const result = await resolveWithEngines("https://youtu.be/x", opts, { engines: ["https://e1.x/"], fetch: fetchMock });
    expect(result).toEqual({ kind: "error", code: "engine_unreachable" });
  });

  it("times out a hanging engine", async () => {
    const fetchMock = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("aborted")))),
    );
    const result = await resolveWithEngines("https://youtu.be/x", opts, {
      engines: ["https://e1.x/"],
      fetch: fetchMock as unknown as typeof fetch,
      timeoutMs: 20,
    });
    expect(result).toEqual({ kind: "error", code: "engine_unreachable" });
  });

  it("returns engine_unreachable when no engine is configured", async () => {
    const result = await resolveWithEngines("https://youtu.be/x", opts, { engines: [] });
    expect(result).toEqual({ kind: "error", code: "engine_unreachable" });
  });
});

describe("getServices", () => {
  it("reads services and version from the first healthy engine", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce(json({ cobalt: { version: "11.2", services: ["youtube", "tiktok"] }, git: {} }));
    expect(await getServices({ engines: ["https://e1.x/", "https://e2.x/"], fetch: fetchMock })).toEqual({
      services: ["youtube", "tiktok"],
      version: "11.2",
    });
  });

  it("returns null when no engine answers", async () => {
    const fetchMock = vi.fn(async () => new Response("nope", { status: 500 }));
    expect(await getServices({ engines: ["https://e1.x/"], fetch: fetchMock })).toBeNull();
  });
});
