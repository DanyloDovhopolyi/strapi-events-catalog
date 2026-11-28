import Link from "next/link";

import { mediaUrl } from "@/shared/strapi";
import type { Locale } from "@/shared/config";
import { formatDateTime, formatPrice } from "@/shared/lib/format";
import { t } from "@/shared/lib/i18n";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent } from "@/shared/ui/card";
import { MediaImage } from "@/shared/ui/media-image";

import type { Event } from "../model/schema";

export function EventCard({ event, locale }: { event: Event; locale: Locale }) {
  const price = event.isFree
    ? t(locale, "events.free")
    : formatPrice(event.price, locale);
  return (
    <Card className="overflow-hidden py-0 transition-shadow hover:shadow-md">
      <Link
        href={`/${locale}/events/${event.slug}`}
        className="flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <MediaImage
          src={event.cover ? mediaUrl(event.cover.url) : null}
          alt={event.cover?.alternativeText ?? ""}
          width={event.cover?.width}
          height={event.cover?.height}
          className="aspect-video w-full"
        />
        <CardContent className="flex flex-1 flex-col gap-2 p-4">
          {event.category ? (
            <Badge variant="secondary" className="self-start">
              {event.category.name}
            </Badge>
          ) : null}
          <h3 className="text-lg leading-snug font-semibold">{event.title}</h3>
          <time
            dateTime={event.startsAt}
            className="text-sm text-muted-foreground"
          >
            {formatDateTime(event.startsAt, locale)}
          </time>
          {event.venue ? (
            <p className="text-sm text-muted-foreground">
              {event.venue.name}
              {event.venue.address ? `, ${event.venue.address.city}` : ""}
            </p>
          ) : null}
          <p className="mt-auto pt-2 text-sm font-medium">{price}</p>
        </CardContent>
      </Link>
    </Card>
  );
}
