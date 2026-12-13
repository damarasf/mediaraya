import { describe, expect, it } from "vitest";
import { format, formatCount, pickLocale, getDictionary } from "@/lib/i18n";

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

describe("formatCount", () => {
  const forms = { one: "{count} link unik", other: "{count} link unik" };
  const en = { one: "{count} duplicate removed", other: "{count} duplicates removed" };

  it("uses the singular form for exactly one", () => {
    expect(formatCount(en, 1)).toBe("1 duplicate removed");
  });
  it("uses the plural form for zero and for more than one", () => {
    expect(formatCount(en, 0)).toBe("0 duplicates removed");
    expect(formatCount(en, 3)).toBe("3 duplicates removed");
  });
  it("fills other placeholders too", () => {
    expect(formatCount({ one: "{count} of {total}", other: "{count} of {total}" }, 1, { total: 4 })).toBe("1 of 4");
    expect(formatCount(forms, 2)).toBe("2 link unik");
  });
  it("reads well in English for every counted string", () => {
    const t = getDictionary("en");
    expect(formatCount(t.bulk.count, 1)).toBe("1 unique link");
    expect(formatCount(t.bulk.invalid, 1)).toBe("1 line is not a link");
    expect(formatCount(t.result.downloadSelected, 1)).toBe("Download 1 item");
  });
});

describe("dictionaries", () => {
  it("never use em or en dashes in UI copy", () => {
    for (const lang of ["id", "en"] as const) {
      expect(JSON.stringify(getDictionary(lang))).not.toMatch(/[–—]/);
    }
  });
});
