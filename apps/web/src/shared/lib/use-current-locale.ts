import { useParams } from "next/navigation";

import { DEFAULT_LOCALE, isLocale, type Locale } from "@/shared/config";

/** Locale of the current route for client components that get no props (not-found, error boundaries). */
export function useCurrentLocale(): Locale {
  const params = useParams<{ locale?: string }>();
  const value = params.locale ?? "";
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
