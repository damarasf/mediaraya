import { describe, expect, it } from "vitest";
import { mapCobaltResponse, toCobaltBody } from "@/lib/cobalt/map";
import { errorGroup } from "@/lib/cobalt/errors";

describe("mapCobaltResponse", () => {
  it("maps tunnel and redirect to a file result", () => {
    expect(mapCobaltResponse({ status: "tunnel", url: "https://e.x/tunnel?id=1", filename: "a.mp4" })).toEqual({
      kind: "file", via: "tunnel", url: "https://e.x/tunnel?id=1", filename: "a.mp4",
    });
    expect(mapCobaltResponse({ status: "redirect", url: "https://cdn.x/v.mp4", filename: "v.mp4" })).toEqual({
      kind: "file", via: "redirect", url: "https://cdn.x/v.mp4", filename: "v.mp4",
    });
  });

  it("maps a picker with background audio and drops items without url", () => {
    const result = mapCobaltResponse({
      status: "picker",
      audio: "https://e.x/a.mp3",
      audioFilename: "a.mp3",
      picker: [
        { type: "photo", url: "https://cdn.x/1.jpg", thumb: "https://cdn.x/1t.jpg" },
        { type: "video", url: "https://cdn.x/2.mp4" },
        { type: "video" },
      ],
    });
    expect(result).toEqual({
      kind: "picker",
      items: [
        { type: "photo", url: "https://cdn.x/1.jpg", thumb: "https://cdn.x/1t.jpg" },
        { type: "video", url: "https://cdn.x/2.mp4" },
      ],
      audio: { url: "https://e.x/a.mp3", filename: "a.mp3" },
    });
  });

  it("treats an empty picker as unavailable content", () => {
    expect(mapCobaltResponse({ status: "picker", picker: [] })).toEqual({ kind: "error", code: "content.post.unavailable" });
  });

  it("maps local-processing to a local_processing error", () => {
    expect(mapCobaltResponse({ status: "local-processing", type: "merge", tunnel: ["a", "b"] })).toEqual({
      kind: "error", code: "local_processing",
    });
  });

  it("strips the error.api prefix and keeps context", () => {
    expect(
      mapCobaltResponse({ status: "error", error: { code: "error.api.content.too_long", context: { service: "youtube", limit: 180 } } }),
    ).toEqual({ kind: "error", code: "content.too_long", service: "youtube", limit: 180 });
  });

  it.each([null, "html", 42, {}, { status: "tunnel" }, { status: "weird" }])("maps %j to unknown_response", (input) => {
    expect(mapCobaltResponse(input)).toEqual({ kind: "error", code: "unknown_response" });
  });
});

describe("toCobaltBody", () => {
  it("builds the cobalt request with local processing disabled", () => {
    expect(
      toCobaltBody("https://youtu.be/x", { mode: "audio", videoQuality: "720", audioFormat: "mp3", audioBitrate: "320", filenameStyle: "pretty" }),
    ).toEqual({
      url: "https://youtu.be/x",
      downloadMode: "audio",
      videoQuality: "720",
      audioFormat: "mp3",
      audioBitrate: "320",
      filenameStyle: "pretty",
      localProcessing: "disabled",
    });
  });
});

describe("toCobaltBody alwaysProxy", () => {
  it("adds alwaysProxy only when requested", () => {
    const o = { mode: "auto", videoQuality: "1080", audioFormat: "mp3", audioBitrate: "128", filenameStyle: "basic" } as const;
    expect(toCobaltBody("https://a.b/c", o, { alwaysProxy: true }).alwaysProxy).toBe(true);
    expect("alwaysProxy" in toCobaltBody("https://a.b/c", o)).toBe(false);
  });
});

describe("errorGroup", () => {
  it.each([
    ["link.invalid", "invalid_link"],
    ["invalid_url", "invalid_link"],
    ["service.unsupported", "unsupported"],
    ["link.unsupported", "unsupported"],
    ["content.video.private", "private"],
    ["content.post.age", "age"],
    ["content.region", "region"],
    ["youtube.login", "youtube_blocked"],
    ["youtube.drm", "drm"],
    ["rate_limited", "rate"],
    ["rate_exceeded", "engine_busy"],
    ["auth.key.invalid", "engine_auth"],
    ["fetch.critical.core", "fetch_fail"],
    ["engine_unreachable", "engine_busy"],
    ["something.new", "generic"],
  ])("%s -> %s", (code, group) => {
    expect(errorGroup(code)).toBe(group);
  });
});
