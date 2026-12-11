import { describe, expect, it, vi } from "vitest";
import { createFallbackResolver } from "@/lib/fallback/client";

const opts = { mode: "audio", videoQuality: "720", audioFormat: "mp3", audioBitrate: "128", filenameStyle: "basic" } as const;

describe("fallback resolver", () => {
  it("posts to /resolve with the api key and absolutizes the tunnel URL", async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ status: "tunnel", url: "/file/abc", filename: "a.mp3" }),
    );
    const resolve = createFallbackResolver("https://fb.example.com", "key-9", fetchMock);
    const result = await resolve("https://example.org/v", opts);
    expect(result).toEqual({ kind: "file", via: "tunnel", url: "https://fb.example.com/file/abc", filename: "a.mp3" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://fb.example.com/resolve");
    expect(new Headers(init.headers).get("authorization")).toBe("Api-Key key-9");
    expect(JSON.parse(String(init.body))).toEqual({ url: "https://example.org/v", mode: "audio", quality: "720", audioFormat: "mp3", audioBitrate: "128" });
  });

  it("returns null when the fallback is down", async () => {
    const resolve = createFallbackResolver("https://fb.example.com", undefined, vi.fn(async () => { throw new Error("x"); }));
    expect(await resolve("https://example.org/v", opts)).toBeNull();
  });
});
