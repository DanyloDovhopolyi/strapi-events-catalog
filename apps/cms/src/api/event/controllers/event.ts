import { factories } from "@strapi/strapi";

import { parseUpcomingQuery } from "../../../domain/upcoming-query";

export default factories.createCoreController(
  "api::event.event",
  ({ strapi }) => ({
    async upcoming(ctx) {
      const parsed = parseUpcomingQuery(ctx.query);
      if (!parsed.ok) return ctx.badRequest(parsed.message);

      const events = await strapi
        .service("api::event.event")
        .findUpcoming(parsed.value);
      return { data: await this.sanitizeOutput(events, ctx) };
    },
  }),
);
