import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "@/lib/storage/settings";
import { addHistory, clearHistory, listHistory, removeHistory, restoreHistory, HISTORY_LIMIT } from "@/lib/storage/history";

class MemoryStorage {
  map = new Map<string, string>();
  getItem(k: string) { return this.map.has(k) ? this.map.get(k)! : null; }
  setItem(k: string, v: string) { this.map.set(k, v); }
  removeItem(k: string) { this.map.delete(k); }
}
class FullStorage extends MemoryStorage {
  setItem() { throw new DOMException("quota", "QuotaExceededError"); }
}

describe("settings", () => {
  it("returns defaults when nothing is stored", () => {
    expect(loadSettings(new MemoryStorage(), { mobile: false })).toEqual(DEFAULT_SETTINGS);
  });
  it("defaults to 720p on mobile", () => {
    expect(loadSettings(new MemoryStorage(), { mobile: true }).videoQuality).toBe("720");
  });
  it("falls back to defaults on corrupt JSON", () => {
    const s = new MemoryStorage();
    s.setItem("mr:settings", "{oops");
    expect(loadSettings(s, { mobile: false })).toEqual(DEFAULT_SETTINGS);
  });
  it("ignores invalid stored values field by field", () => {
    const s = new MemoryStorage();
    s.setItem("mr:settings", JSON.stringify({ videoQuality: "9000", audioFormat: "ogg" }));
    const loaded = loadSettings(s, { mobile: false });
    expect(loaded.videoQuality).toBe(DEFAULT_SETTINGS.videoQuality);
    expect(loaded.audioFormat).toBe("ogg");
  });
  it("round-trips and survives a full storage", () => {
    const s = new MemoryStorage();
    saveSettings({ ...DEFAULT_SETTINGS, audioBitrate: "320" }, s);
    expect(loadSettings(s, { mobile: false }).audioBitrate).toBe("320");
    expect(() => saveSettings(DEFAULT_SETTINGS, new FullStorage())).not.toThrow();
  });
});

describe("history", () => {
  const entry = (n: number) => ({ url: `https://youtu.be/${n}`, filename: `${n}.mp4`, service: "youtube" });

  it("adds newest first and caps the list", () => {
    const s = new MemoryStorage();
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) addHistory(entry(i), s);
    const list = listHistory(s);
    expect(list).toHaveLength(HISTORY_LIMIT);
    expect(list[0].url).toBe(`https://youtu.be/${HISTORY_LIMIT + 4}`);
    expect(list[0].id).toBeTruthy();
    expect(typeof list[0].at).toBe("number");
  });
  it("moves a repeated link to the top instead of duplicating", () => {
    const s = new MemoryStorage();
    addHistory(entry(1), s);
    addHistory(entry(2), s);
    addHistory(entry(1), s);
    expect(listHistory(s).map((e) => e.url)).toEqual(["https://youtu.be/1", "https://youtu.be/2"]);
  });
  it("removes one entry and clears all", () => {
    const s = new MemoryStorage();
    addHistory(entry(1), s);
    addHistory(entry(2), s);
    removeHistory(listHistory(s)[0].id, s);
    expect(listHistory(s)).toHaveLength(1);
    clearHistory(s);
    expect(listHistory(s)).toEqual([]);
  });
  it("returns an empty list for corrupt data", () => {
    const s = new MemoryStorage();
    s.setItem("mr:history", "[1,2");
    expect(listHistory(s)).toEqual([]);
  });
});

describe("restoreHistory", () => {
  it("puts back a snapshot taken before clearing (undo)", () => {
    const s = new MemoryStorage();
    addHistory({ url: "https://youtu.be/a", filename: "a.mp4", service: "youtube" }, s);
    addHistory({ url: "https://youtu.be/b", filename: "b.mp4", service: "youtube" }, s);
    const snapshot = listHistory(s);
    clearHistory(s);
    restoreHistory(snapshot, s);
    expect(listHistory(s)).toEqual(snapshot);
  });

  it("drops invalid entries and keeps the limit", () => {
    const s = new MemoryStorage();
    const many = Array.from({ length: HISTORY_LIMIT + 5 }, (_, i) => ({ id: String(i), url: `https://x.com/${i}`, filename: "", service: null, at: i }));
    restoreHistory([...many, { bogus: true } as never], s);
    expect(listHistory(s)).toHaveLength(HISTORY_LIMIT);
  });
});
