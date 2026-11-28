import { NextResponse, type NextRequest } from "next/server";

import { pathWithDefaultLocale } from "@/shared/config";

/** Every page lives under /uk or /en. A path without a locale is redirected into the default one. */
export function proxy(request: NextRequest) {
  const target = pathWithDefaultLocale(request.nextUrl.pathname);
  if (!target) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, Next internals and files with an extension (favicon, images).
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
