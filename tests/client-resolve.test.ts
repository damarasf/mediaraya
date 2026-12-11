import { describe, expect, it, vi } from "vitest";
import { requestResolve } from "@/lib/client/resolve";

const opts = { mode: "auto", videoQuality: "1080", audioFormat: "mp3", audioBitrate: "128", filenameStyle: "basic" } as const;

describe("requestResolve", () => {
  it("returns the server result", async () => {
    const fetchMock = vi.fn(async () => Response.json({ kind: "file", via: "tunnel", url: "u", filename: "f" }));
    expect(await requestResolve("https://youtu.be/x", opts, { fetch: fetchMock, sleep: async () => {} })).toEqual({
      kind: "file", via: "tunnel", url: "u", filename: "f",
    });
  });

  it("retries once on a transient error", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ kind: "error", code: "engine_unreachable" }, { status: 502 }))
      .mockResolvedValueOnce(Response.json({ kind: "file", via: "tunnel", url: "u", filename: "f" }));
    const sleep = vi.fn(async () => {});
    const result = await requestResolve("https://youtu.be/x", opts, { fetch: fetchMock, sleep });
    expect(result.kind).toBe("file");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledOnce();
  });

  it("does not retry a permanent error", async () => {
    const fetchMock = vi.fn(async () => Response.json({ kind: "error", code: "content.video.private" }));
    await requestResolve("https://youtu.be/x", opts, { fetch: fetchMock, sleep: async () => {} });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("maps a network failure to engine_unreachable", async () => {
    const fetchMock = vi.fn(async () => {
      throw new TypeError("offline");
    });
    expect(await requestResolve("https://youtu.be/x", opts, { fetch: fetchMock, sleep: async () => {} })).toEqual({
      kind: "error", code: "engine_unreachable",
    });
  });
});
