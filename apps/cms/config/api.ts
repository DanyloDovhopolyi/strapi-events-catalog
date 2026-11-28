import type { Core } from "@strapi/strapi";

const config: Core.Config.Api = {
  rest: {
    defaultLimit: 25,
    // Pagination is always bounded: a client cannot ask for the whole table.
    maxLimit: 100,
  },
};

export default config;
