"use client";

import { useEffect, useState } from "react";

export type EngineInfo = { services: string[]; version: string; fallback: boolean; alwaysProxy: boolean; error?: string };

let pending: Promise<EngineInfo | null> | null = null;

function load(): Promise<EngineInfo | null> {
  pending ??= fetch("/api/services")
    .then((res) => res.json() as Promise<EngineInfo>)
    .catch(() => {
      pending = null;
      return null;
    });
  return pending;
}

/** Info mesin (daftar layanan, mode proxy) diambil sekali per sesi halaman. */
export function useEngineInfo(): { info: EngineInfo | null; loading: boolean } {
  const [state, setState] = useState<{ info: EngineInfo | null; loading: boolean }>({ info: null, loading: true });
  useEffect(() => {
    let alive = true;
    load().then((info) => alive && setState({ info, loading: false }));
    return () => {
      alive = false;
    };
  }, []);
  return state;
}
