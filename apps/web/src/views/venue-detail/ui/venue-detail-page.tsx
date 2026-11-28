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
        <h1 className="font-display text-[clamp(1.75rem,1.2rem+2vw,2.5rem)] font-semibold">
          {venue.name}
        </h1>
        <p className="text-muted-foreground">
          {venue.address.city}
          {venue.address.street ? `, ${venue.address.street}` : ""}
        </p>
        {venue.capacity ? (
          <p className="text-muted-foreground">
            {t(locale, "venues.capacity")}: {venue.capacity}
          </p>
        ) : null}
      </header>
      {venue.description ? <RichText content={venue.description} /> : null}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">
          {t(locale, "venues.upcoming")}
        </h2>
        {events.length === 0 ? (
          <p className="text-muted-foreground">
            {t(locale, "venues.noEvents")}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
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
