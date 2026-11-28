"use client";

import Link from "next/link";

// Imported directly, not via the @/shared/lib barrel: the hook must not leak into server modules.
import { useCurrentLocale } from "@/shared/lib/use-current-locale";
import { t } from "@/shared/lib/i18n";
import { Button } from "@/shared/ui/button";
import { StatusTicket } from "@/shared/ui/status-ticket";

/** 404 inside a locale: wrong path, or a notFound() from a page without its own not-found. */
export default function NotFound() {
  const locale = useCurrentLocale();
  return (
    <StatusTicket
      code="404"
      title={t(locale, "notFound.title")}
      text={t(locale, "notFound.text")}
    >
      <Button asChild>
        <Link href={`/${locale}/events`}>{t(locale, "notFound.toEvents")}</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href={`/${locale}/venues`}>{t(locale, "notFound.toVenues")}</Link>
      </Button>
      <Button asChild variant="ghost">
        <Link href={`/${locale}`}>{t(locale, "notFound.home")}</Link>
      </Button>
    </StatusTicket>
  );
}
