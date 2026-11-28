import { cacheLife, cacheTag } from "next/cache";

import type { Locale } from "@/shared/config";
import { listResponse } from "@/shared/api";
import { strapiGet } from "@/shared/strapi";

import { venueSchema, type Venue } from "../model/schema";

const POPULATE = {
  address: { fields: ["city", "street", "lat", "lng"] },
  photos: { fields: ["url", "alternativeText", "width", "height"] },
};

export async function listVenues(locale: Locale): Promise<Venue[]> {
  "use cache";
  cacheTag("venues");
  cacheLife("minutes");
  const response = await strapiGet(
    "venues",
    {
      locale,
      sort: ["name:asc"],
      pagination: { pageSize: 100 },
      populate: POPULATE,
    },
    listResponse(venueSchema),
  );
  return response.data;
}

async function fetchVenue(
  slug: string,
  locale: Locale,
  draft: boolean,
): Promise<Venue | null> {
  const response = await strapiGet(
    "venues",
    {
      locale,
      filters: { slug: { $eq: slug } },
      pagination: { pageSize: 1 },
      populate: POPULATE,
    },
    listResponse(venueSchema),
    { draft },
  );
  return response.data[0] ?? null;
}

async function getVenueCached(
  slug: string,
  locale: Locale,
): Promise<Venue | null> {
  "use cache";
  cacheTag("venues");
  cacheLife("minutes");
  return fetchVenue(slug, locale, false);
}

/** `draft` reads the unpublished version with the server-only token and is never cached. */
export function getVenueBySlug(
  slug: string,
  locale: Locale,
  draft = false,
): Promise<Venue | null> {
  return draft ? fetchVenue(slug, locale, true) : getVenueCached(slug, locale);
}
