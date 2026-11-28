import type { Core } from "@strapi/strapi";

import { tagsToRevalidate } from "../domain/revalidate-tags";

const TIMEOUT_MS = 3000;

async function notifyFrontend(
  strapi: Core.Strapi,
  tags: readonly string[],
): Promise<void> {
  const url = process.env.WEB_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!url || !secret) return;
  try {
    const response = await fetch(`${url}/api/revalidate`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok)
      strapi.log.warn(
        `Revalidate responded ${response.status} for tags: ${tags.join(", ")}`,
      );
  } catch (error) {
    // A frontend that is down must never break saving in the admin.
    strapi.log.warn(
      `Revalidate failed (${tags.join(", ")}): ${error instanceof Error ? error.message : "unknown"}`,
    );
  }
}

/** Tells the Next.js frontend to drop stale cache after content becomes (in)visible. Fire and forget. */
export function registerRevalidate(strapi: Core.Strapi): void {
  strapi.documents.use(async (context, next) => {
    const result = await next();
    const options: { draftAndPublish?: boolean } = context.contentType.options;
    const tags = tagsToRevalidate(
      {
        uid: context.uid,
        draftAndPublish: options.draftAndPublish === true,
      },
      context.action,
    );
    if (tags.length > 0) void notifyFrontend(strapi, tags);
    return result;
  });
}
