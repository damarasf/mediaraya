import { linkFromShare, reuseHref } from "@/lib/links/share";

/**
 * Web Share Target ("Bagikan ke Mediaraya"). Manifest memakai POST agar link
 * tidak muncul di URL permintaan; link diteruskan lewat fragmen (#u=) yang
 * tidak pernah dikirim ke server.
 */
export async function POST(request: Request): Promise<Response> {
  let fields: { url?: string; text?: string; title?: string } = {};
  try {
    const form = await request.formData();
    const get = (k: string) => (typeof form.get(k) === "string" ? (form.get(k) as string).slice(0, 4096) : undefined);
    fields = { url: get("url"), text: get("text"), title: get("title") };
  } catch {}
  const link = linkFromShare(fields);
  return new Response(null, {
    status: 303,
    headers: { location: link ? reuseHref(link) : "/#bagikan-kosong", "cache-control": "no-store" },
  });
}

export function GET(): Response {
  return new Response(null, { status: 303, headers: { location: "/" } });
}
