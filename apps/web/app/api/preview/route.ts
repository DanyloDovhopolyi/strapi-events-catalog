import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

import { getEnv } from "@/shared/config/server";
import { safeInternalPath } from "@/shared/lib";
import { safeEqual } from "@/shared/security";

/** Entry point of the Strapi admin "Open preview" button. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const secret = params.get("secret") ?? "";
  const path = safeInternalPath(params.get("url"));

  if (!safeEqual(secret, getEnv().PREVIEW_SECRET)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!path) return Response.json({ error: "invalid url" }, { status: 400 });

  (await draftMode()).enable();
  return redirect(path);
}
