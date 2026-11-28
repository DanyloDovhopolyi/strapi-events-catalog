import type { Core } from "@strapi/strapi";
import { errors } from "@strapi/utils";

import { type EventData, normalizeEventData } from "../domain/validate-event";

const EVENT_UID = "api::event.event";

/**
 * Document service middleware (the Strapi 5 replacement for v4 lifecycles).
 * Runs for REST, GraphQL, admin and seed alike, because they all go through the Document Service.
 */
export function registerEventValidation(strapi: Core.Strapi): void {
  strapi.documents.use(async (context, next) => {
    if (context.uid !== EVENT_UID) return next();
    if (context.action !== "create" && context.action !== "update")
      return next();

    const params = context.params as { data?: EventData };
    if (!params.data) return next();

    const { data, errors: problems } = normalizeEventData(
      params.data,
      context.action,
    );
    if (problems.length > 0)
      throw new errors.ValidationError(problems.join("; "));

    params.data = data;
    return next();
  });
}
