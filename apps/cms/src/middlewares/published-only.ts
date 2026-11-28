import type { Core } from "@strapi/strapi";

import { isDraftRequestAllowed } from "../domain/draft-access";

/** Route middleware `global::published-only`: blocks `?status=draft` unless the request carries an API token. */
export default (): Core.MiddlewareHandler => async (ctx, next) => {
  const allowed = isDraftRequestAllowed({
    status: ctx.query.status,
    authStrategy: ctx.state.auth?.strategy?.name as string | undefined,
  });
  if (!allowed) return ctx.forbidden("Draft content requires an API token");
  return next();
};
