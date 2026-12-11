import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, pickLocale } from "@/lib/i18n";
import { splitLocalePath } from "@/lib/i18n/path";

/**
 * URL publik tanpa awalan bahasa. Proxy menulis ulang /massal menjadi
 * /id/massal atau /en/massal secara internal, sehingga halaman tetap statis.
 * Kunjungan ke /en/... diarahkan ke path tanpa awalan sambil menyimpan cookie.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { locale: explicit, rest } = splitLocalePath(pathname);

  if (explicit) {
    const url = new URL(rest + search, request.url);
    const response = NextResponse.redirect(url);
    response.cookies.set(LOCALE_COOKIE, explicit, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return response;
  }

  const locale = pickLocale(request.cookies.get(LOCALE_COOKIE)?.value, request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  const response = NextResponse.rewrite(url);
  response.headers.set("Vary", "Cookie, Accept-Language");
  return response;
}

export const config = {
  matcher: ["/((?!api|_next|icons|pwa|sw\\.js|manifest\\.webmanifest|icon\\.svg|apple-icon|robots\\.txt|sitemap\\.xml|logo\\.svg|.*\\..*).*)"],
};
