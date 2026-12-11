import { describe, expect, it, vi } from "vitest";
import { oembedEndpoint, fetchOEmbed } from "@/lib/preview/oembed";

describe("oembedEndpoint", () => {
  it.each([
    ["https://youtu.be/abc", "https://www.youtube.com/oembed?format=json&url=https%3A%2F%2Fyoutu.be%2Fabc"],
    ["https://www.tiktok.com/@a/video/1", "https://www.tiktok.com/oembed?url=https%3A%2F%2Fwww.tiktok.com%2F%40a%2Fvideo%2F1"],
    ["https://vimeo.com/1", "https://vimeo.com/api/oembed.json?url=https%3A%2F%2Fvimeo.com%2F1"],
    ["https://soundcloud.com/a/b", "https://soundcloud.com/oembed?format=json&url=https%3A%2F%2Fsoundcloud.com%2Fa%2Fb"],
    ["https://www.reddit.com/r/a/comments/1/x/", "https://www.reddit.com/oembed?url=https%3A%2F%2Fwww.reddit.com%2Fr%2Fa%2Fcomments%2F1%2Fx%2F"],
    ["https://x.com/a/status/1", "https://publish.twitter.com/oembed?omit_script=1&url=https%3A%2F%2Fx.com%2Fa%2Fstatus%2F1"],
  ])("%s", (url, endpoint) => {
    expect(oembedEndpoint(url)).toBe(endpoint);
  });

  it("returns null for platforms without public oEmbed", () => {
    expect(oembedEndpoint("https://www.instagram.com/p/x/")).toBeNull();
    expect(oembedEndpoint("https://www.facebook.com/watch?v=1")).toBeNull();
    expect(oembedEndpoint("https://example.com/v")).toBeNull();
  });
});

describe("fetchOEmbed", () => {
  it("maps title, author, and https thumbnail", async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ title: "Judul", author_name: "Kanal", thumbnail_url: "https://i.ytimg.com/vi/abc/hq.jpg" }),
    );
    expect(await fetchOEmbed("https://youtu.be/abc", fetchMock)).toEqual({
      title: "Judul", author: "Kanal", thumb: "https://i.ytimg.com/vi/abc/hq.jpg",
    });
  });

  it("drops non-https thumbnails and falls back to author as title", async () => {
    const fetchMock = vi.fn(async () => Response.json({ author_name: "Akun", thumbnail_url: "http://insecure/x.jpg" }));
    expect(await fetchOEmbed("https://x.com/a/status/1", fetchMock)).toEqual({ title: "Akun", author: "Akun" });
  });

  it("returns null on failure or unsupported platform", async () => {
    expect(await fetchOEmbed("https://youtu.be/abc", vi.fn(async () => new Response("", { status: 404 })))).toBeNull();
    expect(await fetchOEmbed("https://www.instagram.com/p/x/", vi.fn())).toBeNull();
  });
});
