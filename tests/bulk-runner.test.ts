import { describe, expect, it, vi } from "vitest";
import { runBulk, type BulkItem } from "@/lib/client/bulk-runner";

const file = (url: string) => ({ kind: "file", via: "tunnel", url: `${url}#f`, filename: "f" }) as const;
const items = (...urls: string[]): BulkItem[] => urls.map((url) => ({ url, status: "queued" }));

describe("runBulk", () => {
  it("processes items in order and reports each result", async () => {
    const order: string[] = [];
    const resolve = vi.fn(async (url: string) => {
      order.push(url);
      return file(url);
    });
    const updates: BulkItem[][] = [];
    const final = await runBulk(items("a", "b"), { resolve, onUpdate: (s) => updates.push(s), sleep: async () => {}, shouldStop: () => false });
    expect(order).toEqual(["a", "b"]);
    expect(final.map((i) => i.status)).toEqual(["done", "done"]);
    expect(updates.some((s) => s[0].status === "working")).toBe(true);
  });

  it("waits and retries once when rate limited", async () => {
    const resolve = vi
      .fn()
      .mockResolvedValueOnce({ kind: "error", code: "rate_limited", retryAfter: 3 })
      .mockResolvedValueOnce(file("a"));
    const sleep = vi.fn(async () => {});
    const final = await runBulk(items("a"), { resolve, onUpdate: () => {}, sleep, shouldStop: () => false });
    expect(sleep).toHaveBeenCalledWith(3000);
    expect(final[0].status).toBe("done");
  });

  it("marks pickers and errors", async () => {
    const resolve = vi
      .fn()
      .mockResolvedValueOnce({ kind: "picker", items: [{ type: "photo", url: "x" }] })
      .mockResolvedValueOnce({ kind: "error", code: "content.video.private" });
    const final = await runBulk(items("a", "b"), { resolve, onUpdate: () => {}, sleep: async () => {}, shouldStop: () => false });
    expect(final.map((i) => i.status)).toEqual(["picker", "error"]);
  });

  it("skips finished items and stops when asked", async () => {
    const resolve = vi.fn(async (url: string) => file(url));
    let calls = 0;
    const start: BulkItem[] = [{ url: "done", status: "done" }, ...items("a", "b")];
    const final = await runBulk(start, { resolve, onUpdate: () => {}, sleep: async () => {}, shouldStop: () => calls++ >= 1 });
    expect(resolve).toHaveBeenCalledTimes(1);
    expect(final.map((i) => i.status)).toEqual(["done", "done", "queued"]);
  });
});
