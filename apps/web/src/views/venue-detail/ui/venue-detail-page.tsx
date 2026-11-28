import { notFound } from "next/navigation";

import { EventCard, listEventsByVenue } from "@/entities/event";
import { getVenueBySlug } from "@/entities/venue";
import type { Locale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";
import { RichText } from "@/shared/ui/rich-text";

export async function VenueDetailPage({
  slug,
  locale,
  draft = false,
}: {
  slug: string;
  locale: Locale;
  draft?: boolean;
}) {
  const venue = await getVenueBySlug(slug, locale, draft);
  if (!venue) notFound();
  const events = await listEventsByVenue(slug, locale);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">{venue.name}</h1>
        <p className="text-muted-foreground">
          {venue.address.city}
          {venue.address.street ? `, ${venue.address.street}` : ""}
          {venue.capacity
            ? ` · ${t(locale, "venues.capacity")}: ${venue.capacity}`
            : ""}
        </p>
      </header>
      {venue.description ? <RichText content={venue.description} /> : null}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">
          {t(locale, "venues.upcoming")}
        </h2>
        {events.length === 0 ? (
          <p className="text-muted-foreground">
            {t(locale, "venues.noEvents")}
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <li key={event.documentId}>
                <EventCard event={event} locale={locale} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export async function getVenueName(slug: string, locale: Locale) {
  return (await getVenueBySlug(slug, locale))?.name ?? null;
}
