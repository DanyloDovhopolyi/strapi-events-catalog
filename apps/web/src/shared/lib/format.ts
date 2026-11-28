import type { Locale } from "@/shared/config";

const INTL_LOCALE: Record<Locale, string> = { uk: "uk-UA", en: "en-GB" };

/** Dates are shown in Kyiv time so server and browser agree. */
const TIME_ZONE = "Europe/Kyiv";

export function formatDateTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

export function formatDateRange(
  startsAt: string,
  endsAt: string | null | undefined,
  locale: Locale,
): string {
  const start = formatDateTime(startsAt, locale);
  return endsAt ? `${start} – ${formatDateTime(endsAt, locale)}` : start;
}

export function formatPrice(
  price: number | null | undefined,
  locale: Locale,
): string | null {
  if (price === null || price === undefined) return null;
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "currency",
    currency: "UAH",
    maximumFractionDigits: 0,
  }).format(price);
}
