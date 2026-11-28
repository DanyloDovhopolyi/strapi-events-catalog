import { factories } from "@strapi/strapi";

import { findVenueAddresses } from "../../../data/venues";
import { uniqueCities } from "../../../domain/unique-cities";
import type { Locale } from "../../../domain/upcoming-query";

export default factories.createCoreService(
  "api::venue.venue",
  ({ strapi }) => ({
    async findCities(locale: Locale) {
      return uniqueCities(await findVenueAddresses(strapi, locale), locale);
    },
  }),
);
