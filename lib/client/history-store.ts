"use client";

import { useSyncExternalStore } from "react";
import { HISTORY_KEY, listHistory, type HistoryEntry } from "@/lib/storage/history";

const EVENT = "mr:history-change";
const EMPTY: HistoryEntry[] = [];
let cached: HistoryEntry[] | null = null;

function subscribe(callback: () => void) {
  const handler = (e: Event) => {
    if (e instanceof StorageEvent && e.key !== HISTORY_KEY) return;
    cached = null;
    callback();
  };
  window.addEventListener("storage", handler);
  window.addEventListener(EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(EVENT, handler);
  };
}

export function notifyHistoryChanged(): void {
  window.dispatchEvent(new Event(EVENT));
}

export function useHistory(): HistoryEntry[] {
  return useSyncExternalStore(subscribe, () => (cached ??= listHistory()), () => EMPTY);
}
