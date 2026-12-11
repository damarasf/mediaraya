"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/client/i18n";

type State = "unknown" | "ok" | "down";

export function EngineStatus() {
  const { t } = useI18n();
  const [state, setState] = useState<State>("unknown");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/health", { signal: controller.signal })
      .then((res) => res.json())
      .then((data: { ok?: boolean }) => setState(data.ok ? "ok" : "down"))
      .catch(() => {
        if (!controller.signal.aborted) setState("down");
      });
    return () => controller.abort();
  }, []);

  if (state === "unknown") return <span className="inline-flex min-h-11 items-center px-3">{t.footer.engine}</span>;

  // Titik di sini menyampaikan status nyata (bukan dekorasi).
  return (
    <span className="inline-flex min-h-11 items-center gap-2 px-3" role="status">
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${state === "ok" ? "bg-accent" : "bg-danger"}`}
      />
      {state === "ok" ? t.footer.engineOk : t.footer.engineDown}
    </span>
  );
}
