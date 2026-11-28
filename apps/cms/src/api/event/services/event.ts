import { factories } from "@strapi/strapi";

import { findUpcomingEvents } from "../../../data/events";
import type { UpcomingQuery } from "../../../domain/upcoming-query";

export default factories.createCoreService(
  "api::event.event",
  ({ strapi }) => ({
    findUpcoming(query: UpcomingQuery) {
      return findUpcomingEvents(strapi, query, new Date());
    },
  }),
);
