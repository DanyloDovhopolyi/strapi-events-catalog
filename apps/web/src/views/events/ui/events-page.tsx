import Link from "next/link";

import { listCategories } from "@/entities/category";
import { EventCard, listEvents } from "@/entities/event";
import { listVenues } from "@/entities/venue";
import {
  EventFilters,
  parseEventFilters,
  toQueryString,
  type RawSearchParams,
} from "@/features/event-filters";
import type { Locale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";
import { Button } from "@/shared/ui/button";

export async function EventsPage({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: Promise<RawSearchParams>;
}) {
  const filters = parseEventFilters(await searchParams);
  const [{ events, pagination }, categories, venues] = await Promise.all([
    listEvents(filters, locale),
    listCategories(locale),
    listVenues(locale),
  ]);
  const cities = [...new Set(venues.map((v) => v.address.city))].toSorted(
    (a, b) => a.localeCompare(b, locale),
  );
  const base = `/${locale}/events`;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-[clamp(1.75rem,1.2rem+2vw,2.5rem)] font-semibold">
        {t(locale, "events.title")}
      </h1>
      <EventFilters
        locale={locale}
        values={filters}
        categories={categories.map((c) => ({ value: c.slug, label: c.name }))}
        cities={cities}
      />
      {events.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-xl border border-dashed p-8">
          <p className="text-muted-foreground">{t(locale, "events.empty")}</p>
          <Button asChild variant="outline">
            <Link href={base}>{t(locale, "events.reset")}</Link>
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {events.map((event) => (
            <li key={event.documentId}>
              <EventCard event={event} locale={locale} />
            </li>
          ))}
        </ul>
      )}
      {pagination.pageCount > 1 ? (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-between"
        >
          {filters.page > 1 ? (
            <Button asChild variant="outline">
              <Link
                href={`${base}${toQueryString(filters, { page: filters.page - 1 })}`}
              >
                {t(locale, "events.prev")}
              </Link>
            </Button>
          ) : (
            <span />
          )}
          <span className="text-sm text-muted-foreground">
            {pagination.page} / {pagination.pageCount}
          </span>
          {filters.page < pagination.pageCount ? (
            <Button asChild variant="outline">
              <Link
                href={`${base}${toQueryString(filters, { page: filters.page + 1 })}`}
              >
                {t(locale, "events.next")}
              </Link>
            </Button>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}
