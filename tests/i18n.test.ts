import { describe, expect, it } from "vitest";
import { format, pickLocale, getDictionary } from "@/lib/i18n";

describe("pickLocale", () => {
  it("prefers a valid cookie", () => {
    expect(pickLocale("en", "id-ID,id;q=0.9")).toBe("en");
  });
  it("ignores an invalid cookie and reads Accept-Language by quality", () => {
    expect(pickLocale("fr", "fr-FR,en;q=0.8,id;q=0.5")).toBe("en");
  });
  it("falls back to Indonesian", () => {
    expect(pickLocale(undefined, "ja-JP")).toBe("id");
    expect(pickLocale(undefined, null)).toBe("id");
  });
});

describe("format", () => {
  it("replaces known placeholders and keeps unknown ones", () => {
    expect(format("{a} dari {b} {c}", { a: 1, b: "dua" })).toBe("1 dari dua {c}");
  });
});

describe("dictionaries", () => {
  it("never use em or en dashes in UI copy", () => {
    for (const lang of ["id", "en"] as const) {
      expect(JSON.stringify(getDictionary(lang))).not.toMatch(/[–—]/);
    }
  });
});
