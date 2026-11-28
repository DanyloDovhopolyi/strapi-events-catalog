import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";
import { EventsPage } from "@/views/events";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/events">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: t(locale, "events.title") } : {};
}

export default async function Page({
  params,
  searchParams,
}: PageProps<"/[locale]/events">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <EventsPage locale={locale} searchParams={searchParams} />;
}
