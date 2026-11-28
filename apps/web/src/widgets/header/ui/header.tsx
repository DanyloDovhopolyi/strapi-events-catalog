import Link from "next/link";
import { Suspense } from "react";

import { LanguageSwitch } from "@/features/language-switch";
import type { Locale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";

export function Header({ locale }: { locale: Locale }) {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href={`/${locale}`}
          className="font-display text-base font-semibold sm:text-lg"
        >
          {t(locale, "site.title")}
        </Link>
        <nav aria-label="Main" className="flex items-center gap-4 text-sm">
          <Link href={`/${locale}/events`} className="hover:underline">
            {t(locale, "nav.events")}
          </Link>
          <Link href={`/${locale}/venues`} className="hover:underline">
            {t(locale, "nav.venues")}
          </Link>
          <Suspense fallback={<span className="w-16" />}>
            <LanguageSwitch current={locale} />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
