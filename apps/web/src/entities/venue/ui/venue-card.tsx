import Link from "next/link";

import type { Locale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";

import type { Venue } from "../model/schema";

export function VenueCard({ venue, locale }: { venue: Venue; locale: Locale }) {
  return (
    <Link
      href={`/${locale}/venues/${venue.slug}`}
      className="group flex flex-col gap-1 rounded-xl border bg-card p-5 transition-colors hover:border-primary"
    >
      <h3 className="font-display text-lg leading-snug font-medium">
        {venue.name}
      </h3>
      <p className="text-muted-foreground">
        {venue.address.city}
        {venue.address.street ? `, ${venue.address.street}` : ""}
      </p>
      {venue.capacity ? (
        <p className="mt-2 text-sm text-muted-foreground">
          {t(locale, "venues.capacity")}: {venue.capacity}
        </p>
      ) : null}
    </Link>
  );
}
