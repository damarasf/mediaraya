export type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const noop: KeyValueStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

/** localStorage bila tersedia (dan tidak diblokir), selain itu penyimpanan kosong. */
export function browserStorage(): KeyValueStorage {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch {}
  return noop;
}

export function readJson(storage: KeyValueStorage, key: string): unknown {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeJson(storage: KeyValueStorage, key: string, value: unknown): boolean {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
