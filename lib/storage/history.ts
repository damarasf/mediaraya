import { normalizeLink } from "@/lib/links/normalize";
import { browserStorage, readJson, writeJson, type KeyValueStorage } from "./local";

export const HISTORY_KEY = "mr:history";
export const HISTORY_LIMIT = 200;

export type HistoryEntry = {
  id: string;
  url: string;
  filename: string;
  service: string | null;
  title?: string;
  at: number;
};

export type NewHistoryEntry = Omit<HistoryEntry, "id" | "at">;

const isEntry = (v: unknown): v is HistoryEntry =>
  typeof v === "object" && v !== null && typeof (v as HistoryEntry).id === "string" && typeof (v as HistoryEntry).url === "string" && typeof (v as HistoryEntry).at === "number";

export function listHistory(storage: KeyValueStorage = browserStorage()): HistoryEntry[] {
  const raw = readJson(storage, HISTORY_KEY);
  return Array.isArray(raw) ? raw.filter(isEntry) : [];
}

export function addHistory(entry: NewHistoryEntry, storage: KeyValueStorage = browserStorage()): void {
  const key = normalizeLink(entry.url);
  const rest = listHistory(storage).filter((e) => normalizeLink(e.url) !== key);
  const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  writeJson(storage, HISTORY_KEY, [{ ...entry, id, at: Date.now() }, ...rest].slice(0, HISTORY_LIMIT));
}

export function removeHistory(id: string, storage: KeyValueStorage = browserStorage()): void {
  writeJson(storage, HISTORY_KEY, listHistory(storage).filter((e) => e.id !== id));
}

export function clearHistory(storage: KeyValueStorage = browserStorage()): void {
  try {
    storage.removeItem(HISTORY_KEY);
  } catch {}
}
