import { describe, expect, it } from "vitest";
import { contactLinks } from "@/lib/content/contact";

describe("contactLinks", () => {
  it("returns nothing when no contact is configured", () => {
    expect(contactLinks({})).toEqual([]);
    expect(contactLinks({ email: " ", instagram: "" })).toEqual([]);
  });

  it("turns an Instagram handle into a profile link", () => {
    expect(contactLinks({ instagram: "contoh.akun" })).toEqual([
      { kind: "instagram", href: "https://www.instagram.com/contoh.akun/", text: "@contoh.akun" },
    ]);
  });

  it("accepts a leading @ or a full profile URL", () => {
    const expected = [{ kind: "instagram", href: "https://www.instagram.com/contoh_akun/", text: "@contoh_akun" }];
    expect(contactLinks({ instagram: "@contoh_akun" })).toEqual(expected);
    expect(contactLinks({ instagram: "https://www.instagram.com/contoh_akun/" })).toEqual(expected);
    expect(contactLinks({ instagram: "instagram.com/contoh_akun?igsh=abc" })).toEqual(expected);
  });

  it("ignores values that are not a valid handle", () => {
    expect(contactLinks({ instagram: "bad handle" })).toEqual([]);
    expect(contactLinks({ instagram: "javascript:alert(1)" })).toEqual([]);
    expect(contactLinks({ instagram: "a".repeat(31) })).toEqual([]);
  });

  it("lists Instagram before email and validates the email", () => {
    expect(contactLinks({ email: "halo@contoh.id", instagram: "contoh" })).toEqual([
      { kind: "instagram", href: "https://www.instagram.com/contoh/", text: "@contoh" },
      { kind: "email", href: "mailto:halo@contoh.id", text: "halo@contoh.id" },
    ]);
    expect(contactLinks({ email: "bukan email" })).toEqual([]);
  });
});
