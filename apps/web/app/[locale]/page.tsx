import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";

import { getHomeSeo, HomePage } from "@/views/home";
import { isLocale } from "@/shared/config";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const seo = await getHomeSeo(locale);
  return {
    title: seo?.metaTitle ?? undefined,
    description: seo?.metaDescription ?? undefined,
  };
}

export default async function Page({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { isEnabled: draft } = await draftMode();
  return <HomePage locale={locale} draft={draft} />;
}
