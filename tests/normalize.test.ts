import { describe, expect, it } from "vitest";
import { dedupeLinks, normalizeLink } from "@/lib/links/normalize";

describe("normalizeLink", () => {
  it("expands youtu.be and drops share tracking", () => {
    expect(normalizeLink("https://youtu.be/abc123?si=XYZ&t=42")).toBe("https://youtube.com/watch?v=abc123&t=42");
  });
  it("lowercases host and strips www and m prefixes", () => {
    expect(normalizeLink("https://M.YouTube.com/watch?v=abc123")).toBe("https://youtube.com/watch?v=abc123");
    expect(normalizeLink("https://www.instagram.com/reel/C1/?igsh=abc&utm_source=ig")).toBe("https://instagram.com/reel/C1");
  });
  it("keeps the meaningful query of other sites", () => {
    expect(normalizeLink("https://www.facebook.com/watch/?v=123&fbclid=x")).toBe("https://facebook.com/watch?v=123");
  });
  it("removes the fragment and trailing slash", () => {
    expect(normalizeLink("https://vimeo.com/123/#comments")).toBe("https://vimeo.com/123");
  });
  it("returns the input unchanged when it is not a URL", () => {
    expect(normalizeLink("bukan link")).toBe("bukan link");
  });
});

describe("dedupeLinks", () => {
  it("dedupes equivalent links and reports invalid lines", () => {
    const result = dedupeLinks([
      "https://youtu.be/abc?si=1",
      "  https://www.youtube.com/watch?v=abc  ",
      "",
      "teks acak",
      "https://vt.tiktok.com/ZS1/",
    ]);
    expect(result.links).toEqual(["https://youtu.be/abc?si=1", "https://vt.tiktok.com/ZS1/"]);
    expect(result.duplicates).toBe(1);
    expect(result.invalid).toBe(1);
  });
});
