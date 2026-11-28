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

export interface DateParts {
  day: string;
  month: string;
  weekday: string;
}

/** Pieces for the date stub on event rows. Kyiv time, like every other date on the site. */
export function formatDateParts(iso: string, locale: Locale): DateParts {
  const parts = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "short",
    weekday: "short",
    timeZone: TIME_ZONE,
  }).formatToParts(new Date(iso));
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: pick("day"),
    month: pick("month").replace(/\.$/, ""),
    weekday: pick("weekday"),
  };
}
