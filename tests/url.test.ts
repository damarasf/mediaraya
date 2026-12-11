import { describe, expect, it } from "vitest";
import { extractUrl, validateUrl } from "@/lib/security/url";

describe("extractUrl", () => {
  it("pulls a link out of surrounding share text", () => {
    expect(extractUrl("lihat ini https://youtu.be/abc123 keren!")).toBe("https://youtu.be/abc123");
  });
  it("adds https to a bare domain link", () => {
    expect(extractUrl("www.tiktok.com/@a/video/1")).toBe("https://www.tiktok.com/@a/video/1");
  });
  it("strips trailing punctuation", () => {
    expect(extractUrl("(https://x.com/a/status/1).")).toBe("https://x.com/a/status/1");
  });
  it("returns null when there is no link", () => {
    expect(extractUrl("halo apa kabar")).toBeNull();
  });
});

describe("validateUrl", () => {
  const rejects: [string, string][] = [
    ["ftp://youtube.com/a", "protocol"],
    ["javascript:alert(1)", "protocol"],
    ["http://localhost:3000/", "internal"],
    ["http://127.0.0.1/", "internal"],
    ["http://10.0.0.1/", "internal"],
    ["http://192.168.1.1/", "internal"],
    ["http://172.16.5.4/", "internal"],
    ["http://169.254.169.254/latest/meta-data", "internal"],
    ["http://100.64.0.1/", "internal"],
    ["http://0.0.0.0/", "internal"],
    ["http://[::1]/", "internal"],
    ["http://[fd00::1]/", "internal"],
    ["http://[fe80::1]/", "internal"],
    ["http://[::ffff:127.0.0.1]/", "internal"],
    ["http://2130706433/", "internal"],
    ["http://0x7f.1/", "internal"],
    ["http://printer.local/", "internal"],
    ["http://router.lan/", "internal"],
    ["http://db.internal/", "internal"],
    ["http://intranet/", "internal"],
    ["http://u:p@youtube.com/", "credentials"],
    ["not a url", "invalid"],
  ];
  it.each(rejects)("rejects %s as %s", (input, reason) => {
    const result = validateUrl(input);
    expect(result).toEqual({ ok: false, reason });
  });

  it("rejects URLs longer than 2048 characters", () => {
    expect(validateUrl("https://youtube.com/" + "a".repeat(2040))).toEqual({ ok: false, reason: "too_long" });
  });

  it.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://vt.tiktok.com/ZS123/",
    "http://8.8.8.8/video.mp4",
    "https://[2606:4700::1111]/",
  ])("accepts %s", (input) => {
    const result = validateUrl(input);
    expect(result.ok).toBe(true);
  });
});
