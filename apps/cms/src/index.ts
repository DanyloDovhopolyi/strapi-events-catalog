import type { Core } from "@strapi/strapi";

import { ensureLocales } from "./bootstrap/locales";
import { syncPublicPermissions } from "./bootstrap/permissions";
import { registerRevalidate } from "./document-middlewares/revalidate";
import { registerEventValidation } from "./document-middlewares/validate-event";
import { seedDemoData } from "./seed";

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    registerEventValidation(strapi);
    registerRevalidate(strapi);
  },

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureLocales(strapi);
    await syncPublicPermissions(strapi);
    if (process.env.SEED_DEMO_DATA === "true") await seedDemoData(strapi);
  },
};
