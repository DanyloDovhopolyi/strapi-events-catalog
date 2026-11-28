import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";

import { isLocale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";
import { EventDetailPage, getEventSeo } from "@/views/event-detail";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/events/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const seo = await getEventSeo(slug, locale);
  if (!seo)
    return {
      title: t(locale, "notFound.eventTitle"),
      robots: { index: false },
    };
  return {
    title: seo.title,
    description: seo.description,
    openGraph: {
      title: seo.title,
      description: seo.description,
      images: seo.image ? [seo.image] : undefined,
    },
  };
}

export default async function Page({
  params,
}: PageProps<"/[locale]/events/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const { isEnabled: draft } = await draftMode();
  return <EventDetailPage slug={slug} locale={locale} draft={draft} />;
}
