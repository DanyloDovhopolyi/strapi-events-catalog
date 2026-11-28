import { factories } from "@strapi/strapi";

const guarded = { middlewares: ["global::published-only"] };

export default factories.createCoreRouter("api::venue.venue", {
  config: { find: guarded, findOne: guarded },
});
