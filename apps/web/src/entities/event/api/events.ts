import { cacheLife, cacheTag } from "next/cache";

import type { Locale } from "@/shared/config";
import { listResponse } from "@/shared/api";
import { strapiGet } from "@/shared/strapi";

import {
  buildEventsQuery,
  EVENT_POPULATE,
  roundToHour,
  type EventFilters,
} from "../model/query";
import { eventSchema, type Event } from "../model/schema";

const eventsResponse = listResponse(eventSchema);

export async function listEvents(filters: EventFilters, locale: Locale) {
  "use cache";
  cacheTag("events");
  cacheLife("minutes");
  const { data, meta } = await strapiGet(
    "events",
    buildEventsQuery(filters, locale, roundToHour(new Date())),
    eventsResponse,
  );
  return { events: data, pagination: meta.pagination };
}

export async function listEventsByVenue(
  venueSlug: string,
  locale: Locale,
): Promise<Event[]> {
  "use cache";
  cacheTag("events", "venues");
  cacheLife("minutes");
  const query = buildEventsQuery({}, locale, roundToHour(new Date()));
  query.filters.$and.push({ venue: { slug: { $eq: venueSlug } } });
  const { data } = await strapiGet("events", query, eventsResponse);
  return data;
}

async function fetchEvent(
  slug: string,
  locale: Locale,
  draft: boolean,
): Promise<Event | null> {
  const { data } = await strapiGet(
    "events",
    {
      locale,
      filters: { slug: { $eq: slug } },
      pagination: { pageSize: 1 },
      populate: EVENT_POPULATE,
    },
    eventsResponse,
    { draft },
  );
  return data[0] ?? null;
}

async function getEventCached(
  slug: string,
  locale: Locale,
): Promise<Event | null> {
  "use cache";
  cacheTag("events");
  cacheLife("minutes");
  return fetchEvent(slug, locale, false);
}

/** `draft` reads the unpublished version with the server-only token and is never cached. */
export function getEventBySlug(
  slug: string,
  locale: Locale,
  draft = false,
): Promise<Event | null> {
  return draft ? fetchEvent(slug, locale, true) : getEventCached(slug, locale);
}
