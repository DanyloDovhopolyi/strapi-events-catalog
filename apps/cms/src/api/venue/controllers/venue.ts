import { factories } from "@strapi/strapi";
import { z } from "zod";

import { LOCALES } from "../../../domain/upcoming-query";

const citiesQuery = z.object({ locale: z.enum(LOCALES).default("uk") });

export default factories.createCoreController(
  "api::venue.venue",
  ({ strapi }) => ({
    async cities(ctx) {
      const parsed = citiesQuery.safeParse(ctx.query);
      if (!parsed.success)
        return ctx.badRequest("locale must be one of: " + LOCALES.join(", "));
      const data = await strapi
        .service("api::venue.venue")
        .findCities(parsed.data.locale);
      return { data };
    },
  }),
);
