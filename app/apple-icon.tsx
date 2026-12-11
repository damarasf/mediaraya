import { ImageResponse } from "next/og";
import { brandIconSvg, svgDataUri } from "@/lib/brand/icon-svg";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  // iOS membulatkan sudut sendiri, jadi latar dibuat penuh.
  // eslint-disable-next-line @next/next/no-img-element
  return new ImageResponse(<img src={svgDataUri(brandIconSvg({ pad: 0.08, rounded: false }))} width={180} height={180} alt="" />, size);
}
