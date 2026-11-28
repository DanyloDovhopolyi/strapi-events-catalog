import { DEFAULT_LOCALE, isLocale } from "./locales";

/**
 * Where to send a path that does not start with a supported locale, or null when it already does.
 * `/events` → `/uk/events`; `/xx/page` → `/uk/xx/page` (which then renders the localized 404).
 */
export function pathWithDefaultLocale(pathname: string): string | null {
  const first = pathname.split("/")[1] ?? "";
  if (isLocale(first)) return null;
  return pathname === "/"
    ? `/${DEFAULT_LOCALE}`
    : `/${DEFAULT_LOCALE}${pathname}`;
}
