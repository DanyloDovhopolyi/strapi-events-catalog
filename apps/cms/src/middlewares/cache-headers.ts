import type { Core } from "@strapi/strapi";

import { cacheControlFor } from "../domain/cache-control";

/** Route middleware: `global::cache-headers`. Anonymous GET is cacheable by CDN, token requests are not. */
export default (): Core.MiddlewareHandler => async (ctx, next) => {
  await next();
  const value = cacheControlFor({
    method: ctx.method,
    status: ctx.status,
    hasAuthorization: Boolean(ctx.request.headers.authorization),
  });
  if (value) ctx.set("Cache-Control", value);
};
