import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";
import { VenuesPage } from "@/views/venues";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/venues">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: t(locale, "venues.title") } : {};
}

export default async function Page({ params }: PageProps<"/[locale]/venues">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <VenuesPage locale={locale} />;
}
