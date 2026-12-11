"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_SETTINGS, SETTINGS_KEY, loadSettings, saveSettings, type Settings } from "@/lib/storage/settings";

const EVENT = "mr:settings-change";
let cached: Settings | null = null;

function subscribe(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === SETTINGS_KEY) {
      cached = null;
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, callback);
  };
}

const getSnapshot = () => (cached ??= loadSettings());
const getServerSnapshot = () => DEFAULT_SETTINGS;

export function setSettings(patch: Partial<Settings>): void {
  cached = { ...getSnapshot(), ...patch };
  saveSettings(cached);
  window.dispatchEvent(new Event(EVENT));
}

export function resetSettings(): void {
  try {
    localStorage.removeItem(SETTINGS_KEY);
  } catch {}
  cached = null;
  window.dispatchEvent(new Event(EVENT));
}

/** Pengaturan tersinkron antar komponen dan antar tab. Server selalu merender bawaan. */
export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
