import { ImageResponse } from "next/og";
import { brandIconSvg, svgDataUri } from "@/lib/brand/icon-svg";

const ICONS = {
  "icon-192.png": { size: 192, pad: 0, rounded: true },
  "icon-512.png": { size: 512, pad: 0, rounded: true },
  "maskable-512.png": { size: 512, pad: 0.12, rounded: false },
} as const;

export function generateStaticParams() {
  return Object.keys(ICONS).map((icon) => ({ icon }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ icon: string }> }): Promise<Response> {
  const { icon } = await params;
  const spec = ICONS[icon as keyof typeof ICONS];
  if (!spec) return new Response("Not found", { status: 404 });
  const src = svgDataUri(brandIconSvg({ pad: spec.pad, rounded: spec.rounded }));
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={spec.size} height={spec.size} alt="" />,
    { width: spec.size, height: spec.size, headers: { "cache-control": "public, max-age=31536000, immutable" } },
  );
}
