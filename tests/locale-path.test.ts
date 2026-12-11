import { describe, expect, it } from "vitest";
import { splitLocalePath } from "@/lib/i18n/path";

describe("splitLocalePath", () => {
  it("detects an explicit locale prefix and strips it", () => {
    expect(splitLocalePath("/en/massal")).toEqual({ locale: "en", rest: "/massal" });
    expect(splitLocalePath("/id")).toEqual({ locale: "id", rest: "/" });
  });
  it("returns null locale for unprefixed paths", () => {
    expect(splitLocalePath("/massal")).toEqual({ locale: null, rest: "/massal" });
    expect(splitLocalePath("/")).toEqual({ locale: null, rest: "/" });
  });
  it("does not treat lookalike segments as locales", () => {
    expect(splitLocalePath("/english")).toEqual({ locale: null, rest: "/english" });
  });
});
