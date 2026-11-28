"use client";

import Link from "next/link";
import { useEffect } from "react";

// Imported directly, not via the @/shared/lib barrel: the hook must not leak into server modules.
import { useCurrentLocale } from "@/shared/lib/use-current-locale";
import { t } from "@/shared/lib/i18n";
import { Button } from "@/shared/ui/button";
import { StatusTicket } from "@/shared/ui/status-ticket";

interface ErrorProps {
  /** Whatever was thrown. Server errors arrive as Error with a digest; client throws may be anything. */
  error: unknown;
  /** Re-fetches and re-renders the segment (Next 16.3+). */
  retry: () => void;
}

function digestOf(error: unknown): string | undefined {
  if (!(error instanceof Error) || !("digest" in error)) return undefined;
  return typeof error.digest === "string" ? error.digest : undefined;
}

/** Error boundary for every page under a locale: the header stays, the content offers a retry. */
export default function LocaleError({ error, retry }: ErrorProps) {
  const locale = useCurrentLocale();
  const digest = digestOf(error);

  useEffect(() => {
    // The place to report to an error tracker; the digest matches the server log entry.
    // oxlint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <div role="alert">
      <title>{`${t(locale, "error.title")} | ${t(locale, "site.title")}`}</title>
      <StatusTicket
        code="!"
        title={t(locale, "error.title")}
        text={t(locale, "error.cms")}
      >
        <Button onClick={retry}>{t(locale, "error.retry")}</Button>
        <Button asChild variant="ghost">
          <Link href={`/${locale}`}>{t(locale, "notFound.home")}</Link>
        </Button>
        {digest ? (
          <p className="w-full text-sm text-muted-foreground">
            {t(locale, "error.code")}: <code>{digest}</code>
          </p>
        ) : null}
      </StatusTicket>
    </div>
  );
}
