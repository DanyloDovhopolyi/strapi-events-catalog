"use client";

import Link from "next/link";

// Imported directly, not via the @/shared/lib barrel: the hook must not leak into server modules.
import { useCurrentLocale } from "@/shared/lib/use-current-locale";
import { t } from "@/shared/lib/i18n";
import { Button } from "@/shared/ui/button";
import { StatusTicket } from "@/shared/ui/status-ticket";

/** An event slug that does not exist (or was unpublished): point to the rest of the agenda. */
export default function EventNotFound() {
  const locale = useCurrentLocale();
  return (
    <StatusTicket
      code="404"
      title={t(locale, "notFound.eventTitle")}
      text={t(locale, "notFound.eventText")}
    >
      <Button asChild>
        <Link href={`/${locale}/events`}>{t(locale, "notFound.toEvents")}</Link>
      </Button>
      <Button asChild variant="ghost">
        <Link href={`/${locale}`}>{t(locale, "notFound.home")}</Link>
      </Button>
    </StatusTicket>
  );
}
