import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";

import { isLocale } from "@/shared/config";
import { getVenueName, VenueDetailPage } from "@/views/venue-detail";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/venues/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const name = await getVenueName(slug, locale);
  return name ? { title: name } : {};
}

export default async function Page({
  params,
}: PageProps<"/[locale]/venues/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const { isEnabled: draft } = await draftMode();
  return <VenueDetailPage slug={slug} locale={locale} draft={draft} />;
}
