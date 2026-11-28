import type { UpcomingQuery } from "./upcoming-query";

type Filter = Record<string, unknown>;

/** Strapi `filters` for "events that have not finished yet". Pure: `now` is injected. */
export function buildUpcomingFilters(
  query: UpcomingQuery,
  now: Date,
): { $and: Filter[] } {
  const iso = now.toISOString();
  const and: Filter[] = [
    {
      $or: [
        { endsAt: { $gte: iso } },
        { $and: [{ endsAt: { $null: true } }, { startsAt: { $gte: iso } }] },
      ],
    },
  ];
  if (query.city)
    and.push({ venue: { address: { city: { $eqi: query.city } } } });
  if (query.category) and.push({ category: { slug: { $eq: query.category } } });
  if (query.free !== undefined) and.push({ isFree: { $eq: query.free } });
  return { $and: and };
}
