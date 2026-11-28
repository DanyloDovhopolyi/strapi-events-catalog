import { revalidateTag } from "next/cache";

import { getEnv } from "@/shared/config/server";
import { parseRevalidateBody, safeEqual } from "@/shared/security";

/** Called by Strapi after publish/unpublish/delete. The secret is checked on every request. */
export async function POST(request: Request) {
  const provided = request.headers.get("x-revalidate-secret") ?? "";
  if (!safeEqual(provided, getEnv().REVALIDATE_SECRET)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = parseRevalidateBody(await request.json().catch(() => null));
  if (!body.ok)
    return Response.json({ error: "invalid body" }, { status: 400 });

  for (const tag of body.tags) revalidateTag(tag, "max");
  return Response.json({ revalidated: body.tags });
}
