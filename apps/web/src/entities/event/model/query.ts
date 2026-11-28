import type { Locale } from "@/shared/config";

export interface EventFilters {
  q?: string | undefined;
  category?: string | undefined;
  city?: string | undefined;
  free?: boolean | undefined;
  page?: number | undefined;
}

export const EVENTS_PAGE_SIZE = 9;

export const EVENT_POPULATE = {
  cover: { fields: ["url", "alternativeText", "width", "height"] },
  category: { fields: ["name", "slug", "color"] },
  venue: {
    fields: ["name", "slug"],
    populate: { address: { fields: ["city", "street", "lat", "lng"] } },
  },
  seo: {
    populate: {
      shareImage: { fields: ["url", "alternativeText", "width", "height"] },
    },
  },
};

/** Events that have not finished. `nowIso` is injected so the function stays pure. */
export function buildEventsQuery(
  filters: EventFilters,
  locale: Locale,
  nowIso: string,
) {
  const and: Record<string, unknown>[] = [
    {
      $or: [
        { endsAt: { $gte: nowIso } },
        { $and: [{ endsAt: { $null: true } }, { startsAt: { $gte: nowIso } }] },
      ],
    },
  ];
  if (filters.q) and.push({ title: { $containsi: filters.q } });
  if (filters.category)
    and.push({ category: { slug: { $eq: filters.category } } });
  if (filters.city)
    and.push({ venue: { address: { city: { $eqi: filters.city } } } });
  if (filters.free) and.push({ isFree: { $eq: true } });

  return {
    locale,
    filters: { $and: and },
    sort: ["startsAt:asc"],
    pagination: { page: filters.page ?? 1, pageSize: EVENTS_PAGE_SIZE },
    populate: EVENT_POPULATE,
  };
}

/** Round to the hour: "now" is part of the cache key, so exact milliseconds would never hit the cache. */
export function roundToHour(date: Date): string {
  const d = new Date(date);
  d.setUTCMinutes(0, 0, 0);
  return d.toISOString();
}
