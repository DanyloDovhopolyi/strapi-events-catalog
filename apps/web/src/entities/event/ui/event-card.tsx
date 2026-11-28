import Link from "next/link";

import { mediaUrl } from "@/shared/strapi";
import type { Locale } from "@/shared/config";
import { cn, formatPrice, safeHexColor } from "@/shared/lib";
import { t } from "@/shared/lib/i18n";
import { MediaImage } from "@/shared/ui/media-image";

import type { Event } from "../model/schema";

import { DateStub } from "./date-stub";

/** One row of the agenda: a ticket stub with the date on the left and a dashed perforation. */
export function EventCard({ event, locale }: { event: Event; locale: Locale }) {
  const isFree = event.isFree;
  const price = isFree
    ? t(locale, "events.free")
    : formatPrice(event.price, locale);
  const stripe = safeHexColor(event.category?.color);
  const place = [event.venue?.name, event.venue?.address?.city]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      href={`/${locale}/events/${event.slug}`}
      style={stripe ? { borderInlineStartColor: stripe } : undefined}
      className="group grid grid-cols-[4.75rem_1fr] items-stretch rounded-xl border border-s-[6px] bg-card transition-colors hover:border-primary sm:grid-cols-[6rem_1fr_auto]"
    >
      <div className="flex items-center justify-center px-2 py-4">
        <DateStub iso={event.startsAt} locale={locale} />
      </div>
      <div className="stub-perforation flex min-w-0 flex-col justify-center gap-1 px-4 py-4">
        <h3 className="font-display text-base leading-snug font-medium sm:text-lg">
          {event.title}
        </h3>
        {place ? (
          <p className="text-sm text-muted-foreground">{place}</p>
        ) : null}
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          {event.category ? (
            <span className="text-muted-foreground">{event.category.name}</span>
          ) : null}
          <span
            className={cn(
              "font-medium",
              isFree &&
                "rounded-full bg-primary px-2.5 py-0.5 text-primary-foreground",
            )}
          >
            {price}
          </span>
        </p>
      </div>
      {event.cover ? (
        <MediaImage
          src={mediaUrl(event.cover.url)}
          alt={event.cover.alternativeText ?? ""}
          width={event.cover.width}
          height={event.cover.height}
          sizes="144px"
          className="hidden size-full w-36 rounded-e-[0.6rem] sm:block"
        />
      ) : null}
    </Link>
  );
}
