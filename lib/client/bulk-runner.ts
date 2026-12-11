import type { ResolveResult } from "@/lib/cobalt/types";

export type BulkStatus = "queued" | "working" | "done" | "picker" | "error";
export type BulkItem = { url: string; status: BulkStatus; result?: ResolveResult };

type Deps = {
  resolve: (url: string) => Promise<ResolveResult>;
  onUpdate: (items: BulkItem[]) => void;
  sleep: (ms: number) => Promise<void>;
  shouldStop: () => boolean;
  /** Dipanggil untuk tiap hasil file (mis. memicu unduhan). */
  onFile?: (result: Extract<ResolveResult, { kind: "file" }>, url: string) => Promise<void> | void;
};

const statusOf = (r: ResolveResult): BulkStatus => (r.kind === "file" ? "done" : r.kind === "picker" ? "picker" : "error");

/** Proses antrean satu per satu. Item yang sudah selesai dilewati, sehingga bisa dipakai untuk "ulangi yang gagal". */
export async function runBulk(initial: BulkItem[], deps: Deps): Promise<BulkItem[]> {
  const items = initial.map((i) => ({ ...i }));
  const emit = () => deps.onUpdate(items.map((i) => ({ ...i })));

  for (const item of items) {
    if (item.status !== "queued") continue;
    if (deps.shouldStop()) break;

    item.status = "working";
    emit();

    let result = await deps.resolve(item.url);
    if (result.kind === "error" && result.code === "rate_limited") {
      await deps.sleep((result.retryAfter ?? 30) * 1000);
      result = await deps.resolve(item.url);
    }

    item.result = result;
    item.status = statusOf(result);
    if (result.kind === "file") await deps.onFile?.(result, item.url);
    emit();
  }
  return items;
}
