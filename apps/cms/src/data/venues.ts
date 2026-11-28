import type { Core } from "@strapi/strapi";

import type { HasCity } from "../domain/unique-cities";
import type { Locale } from "../domain/upcoming-query";

/** Published venues with their address only; enough to derive the city list. */
export async function findVenueAddresses(
  strapi: Core.Strapi,
  locale: Locale,
): Promise<HasCity[]> {
  const venues = await strapi.documents("api::venue.venue").findMany({
    locale,
    status: "published",
    fields: ["id"],
    populate: { address: { fields: ["city"] } },
    limit: 1000,
  });
  return venues;
}
