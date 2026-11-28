import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { isLocale, LOCALES } from "@/shared/config";
import { cn } from "@/shared/lib/cn";
import { t } from "@/shared/lib/i18n";
import { Header } from "@/widgets/header";
import { PreviewBanner } from "@/widgets/preview-banner";

import "../globals.css";

const onest = Onest({
  subsets: ["latin", "cyrillic"],
  variable: "--font-onest",
});
const unbounded = Unbounded({
  subsets: ["latin", "cyrillic"],
  variable: "--font-unbounded",
});

// Tells the browser both themes are supported before CSS loads (avoids a white flash in dark mode).
export const viewport: Viewport = { colorScheme: "light dark" };

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: {
      default: t(locale, "site.title"),
      template: `%s | ${t(locale, "site.title")}`,
    },
    alternates: {
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html
      lang={locale}
      className={cn("h-full antialiased", onest.variable, unbounded.variable)}
    >
      <body className="flex min-h-full flex-col">
        <Suspense>
          <PreviewBanner locale={locale} />
        </Suspense>
        <Header locale={locale} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
