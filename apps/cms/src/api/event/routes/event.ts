import { factories } from "@strapi/strapi";

const guarded = { middlewares: ["global::published-only"] };

export default factories.createCoreRouter("api::event.event", {
  config: { find: guarded, findOne: guarded },
});
