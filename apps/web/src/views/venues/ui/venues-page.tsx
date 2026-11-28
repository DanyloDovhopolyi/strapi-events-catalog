import { connection } from "next/server";

import { listVenues, VenueCard } from "@/entities/venue";
import type { Locale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";

export async function VenuesPage({ locale }: { locale: Locale }) {
  await connection();
  const venues = await listVenues(locale);
  return (
    <div className="space-y-6">
      <h1 className="font-display text-[clamp(1.75rem,1.2rem+2vw,2.5rem)] font-semibold">
        {t(locale, "venues.title")}
      </h1>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {venues.map((venue) => (
          <li key={venue.documentId}>
            <VenueCard venue={venue} locale={locale} />
          </li>
        ))}
      </ul>
    </div>
  );
}
