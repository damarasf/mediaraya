import type { LinkPreview } from "@/lib/preview/types";

export async function fetchPreview(url: string, signal?: AbortSignal): Promise<LinkPreview | null> {
  try {
    const res = await fetch("/api/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url }),
      signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { preview: LinkPreview | null };
    return data.preview ?? null;
  } catch {
    return null;
  }
}
