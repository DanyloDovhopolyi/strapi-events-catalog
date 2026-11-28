import type { Event } from "@/entities/event";
import { safeHttpUrl } from "@/shared/lib";

/** schema.org/Event structured data. Pure, so it can be unit-tested. */
export function buildEventJsonLd(
  event: Event,
  imageUrl: string | null,
  pageUrl: string,
) {
  const ticketUrl = safeHttpUrl(event.ticketUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.startsAt,
    ...(event.endsAt ? { endDate: event.endsAt } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: pageUrl,
    ...(event.summary ? { description: event.summary } : {}),
    ...(imageUrl ? { image: [imageUrl] } : {}),
    ...(event.venue
      ? {
          location: {
            "@type": "Place",
            name: event.venue.name,
            ...(event.venue.address
              ? {
                  address: {
                    "@type": "PostalAddress",
                    addressLocality: event.venue.address.city,
                    ...(event.venue.address.street
                      ? { streetAddress: event.venue.address.street }
                      : {}),
                  },
                }
              : {}),
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: event.isFree ? 0 : (event.price ?? 0),
      priceCurrency: "UAH",
      availability: "https://schema.org/InStock",
      ...(ticketUrl ? { url: ticketUrl } : {}),
    },
  };
}

/** JSON inside <script> must not be able to close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
