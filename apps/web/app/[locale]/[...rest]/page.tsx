import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[...rest]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? { title: t(locale, "notFound.title"), robots: { index: false } }
    : {};
}

/**
 * Any path inside a locale that no route matches: render the localized 404 inside the site layout.
 */
export default async function CatchAll({
  params,
}: PageProps<"/[locale]/[...rest]">) {
  // Awaiting params first lets generateMetadata (the 404 title) resolve before notFound().
  await params;
  notFound();
}
