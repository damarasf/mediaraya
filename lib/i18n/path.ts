import { isLocale, type Locale } from "./index";

/** Pisahkan awalan locale (/en/...) dari path. */
export function splitLocalePath(pathname: string): { locale: Locale | null; rest: string } {
  const match = /^\/([^/]+)(\/.*)?$/.exec(pathname);
  if (match && isLocale(match[1])) {
    return { locale: match[1], rest: match[2] || "/" };
  }
  return { locale: null, rest: pathname };
}
