import type { Core } from "@strapi/strapi";

import { buildUpcomingFilters } from "../domain/upcoming-filters";
import type { UpcomingQuery } from "../domain/upcoming-query";

/** The only place that knows how upcoming events are read and which relations are populated. */
export function findUpcomingEvents(
  strapi: Core.Strapi,
  query: UpcomingQuery,
  now: Date,
) {
  return strapi.documents("api::event.event").findMany({
    locale: query.locale,
    status: "published",
    filters: buildUpcomingFilters(query, now) as never,
    sort: ["startsAt:asc"],
    limit: query.limit,
    fields: [
      "title",
      "slug",
      "summary",
      "startsAt",
      "endsAt",
      "isFree",
      "price",
      "ticketUrl",
    ],
    populate: {
      cover: true,
      category: { fields: ["name", "slug", "color"] },
      venue: { fields: ["name", "slug"], populate: { address: true } },
    },
  });
}
