import { factories } from "@strapi/strapi";

export default factories.createCoreRouter("api::homepage.homepage", {
  config: { find: { middlewares: ["global::published-only"] } },
});
