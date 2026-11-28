import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

import { safeInternalPath } from "@/shared/lib";

export async function GET(request: Request) {
  const path =
    safeInternalPath(new URL(request.url).searchParams.get("url")) ?? "/";
  (await draftMode()).disable();
  return redirect(path);
}
