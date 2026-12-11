import { describe, expect, it } from "vitest";
import { detectPlatform, platformLabel } from "@/lib/platforms";

describe("detectPlatform", () => {
  it.each([
    ["https://youtu.be/x", "youtube"],
    ["https://music.youtube.com/watch?v=x", "youtube"],
    ["https://www.youtube.com/shorts/x", "youtube"],
    ["https://fb.watch/abc/", "facebook"],
    ["https://www.instagram.com/p/x/", "instagram"],
    ["https://vm.tiktok.com/x/", "tiktok"],
    ["https://on.soundcloud.com/x", "soundcloud"],
    ["https://x.com/a/status/1", "twitter"],
    ["https://twitter.com/a/status/1", "twitter"],
    ["https://old.reddit.com/r/a/comments/1/", "reddit"],
    ["https://v.redd.it/abc", "reddit"],
    ["https://player.vimeo.com/video/1", "vimeo"],
    ["https://pin.it/abc", "pinterest"],
    ["https://id.pinterest.com/pin/1/", "pinterest"],
    ["https://bsky.app/profile/a/post/1", "bsky"],
    ["https://www.bilibili.com/video/x", "bilibili"],
    ["https://clips.twitch.tv/x", "twitch"],
  ])("%s is %s", (url, id) => {
    expect(detectPlatform(url)).toBe(id);
  });

  it("returns null for unknown hosts and lookalikes", () => {
    expect(detectPlatform("https://example.com/video")).toBeNull();
    expect(detectPlatform("https://notyoutube.com/watch")).toBeNull();
    expect(detectPlatform("bukan link")).toBeNull();
  });

  it("has a label for every platform", () => {
    expect(platformLabel("twitter")).toBe("X (Twitter)");
  });
});
