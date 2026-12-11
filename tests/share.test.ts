import { describe, expect, it } from "vitest";
import { linkFromShare, readLinkFromHash, reuseHref } from "@/lib/links/share";

describe("reuseHref / readLinkFromHash", () => {
  it("round-trips a link through the URL fragment", () => {
    const url = "https://www.youtube.com/watch?v=abc&t=10";
    const href = reuseHref(url);
    expect(href.startsWith("/#u=")).toBe(true);
    expect(href).not.toContain("?v=");
    expect(readLinkFromHash(href.slice(1))).toBe(url);
  });

  it("returns null for empty or unrelated fragments", () => {
    expect(readLinkFromHash("")).toBeNull();
    expect(readLinkFromHash("#konten")).toBeNull();
    expect(readLinkFromHash("#u=")).toBeNull();
  });
});

describe("linkFromShare", () => {
  it("prefers the url field", () => {
    expect(linkFromShare({ url: "https://vimeo.com/1", text: "https://youtu.be/x" })).toBe("https://vimeo.com/1");
  });

  it("finds a link inside shared text (Android puts it there)", () => {
    expect(linkFromShare({ text: "Lihat ini https://vt.tiktok.com/ZS123/ keren" })).toBe("https://vt.tiktok.com/ZS123/");
  });

  it("falls back to the title and returns null when there is no link", () => {
    expect(linkFromShare({ title: "https://x.com/a/status/1" })).toBe("https://x.com/a/status/1");
    expect(linkFromShare({ text: "tidak ada link" })).toBeNull();
  });

  it("rejects internal addresses", () => {
    expect(linkFromShare({ url: "http://127.0.0.1/x" })).toBeNull();
  });
});
