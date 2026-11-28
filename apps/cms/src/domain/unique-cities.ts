export interface HasCity {
  readonly address?: { readonly city?: string | null } | null;
}

/** Unique, trimmed, non-empty city names, sorted for the given locale. */
export function uniqueCities(
  venues: readonly HasCity[],
  locale = "uk",
): string[] {
  const cities = new Set<string>();
  for (const venue of venues) {
    const city = venue.address?.city?.trim();
    if (city) cities.add(city);
  }
  return [...cities].toSorted((a, b) => a.localeCompare(b, locale));
}
