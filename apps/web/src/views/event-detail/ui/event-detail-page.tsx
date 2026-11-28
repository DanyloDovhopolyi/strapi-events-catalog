import Link from "next/link";
import { notFound } from "next/navigation";

import { getEventBySlug } from "@/entities/event";
import { mediaUrl } from "@/shared/strapi";
import type { Locale } from "@/shared/config";
import { formatDateRange, formatPrice, safeHttpUrl } from "@/shared/lib";
import { t } from "@/shared/lib/i18n";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { MediaImage } from "@/shared/ui/media-image";
import { RichText } from "@/shared/ui/rich-text";

import { buildEventJsonLd, serializeJsonLd } from "../model/json-ld";

function osmEmbedUrl(lat: number, lng: number): string {
  const d = 0.005;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d},${lng + d},${lat + d}&layer=mapnik&marker=${lat},${lng}`;
}

export async function EventDetailPage({
  slug,
  locale,
  draft = false,
}: {
  slug: string;
  locale: Locale;
  draft?: boolean;
}) {
  const event = await getEventBySlug(slug, locale, draft);
  if (!event) notFound();

  const price = event.isFree
    ? t(locale, "events.free")
    : formatPrice(event.price, locale);
  const ticketUrl = safeHttpUrl(event.ticketUrl);
  const cover = event.cover ? mediaUrl(event.cover.url) : null;
  const address = event.venue?.address;
  const jsonLd = buildEventJsonLd(
    event,
    cover,
    `/${locale}/events/${event.slug}`,
  );

  return (
    <article className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <Link
        href={`/${locale}/events`}
        className="text-sm text-muted-foreground hover:underline"
      >
        ← {t(locale, "events.back")}
      </Link>
      <MediaImage
        src={cover}
        alt={event.cover?.alternativeText ?? ""}
        width={event.cover?.width}
        height={event.cover?.height}
        priority
        sizes="(min-width: 1024px) 896px, 100vw"
        className="aspect-[21/9] w-full rounded-lg"
      />
      <header className="space-y-2">
        {event.category ? (
          <Badge variant="secondary">{event.category.name}</Badge>
        ) : null}
        <h1 className="text-3xl font-semibold tracking-tight">{event.title}</h1>
        <p className="text-muted-foreground">
          <time dateTime={event.startsAt}>
            {formatDateRange(event.startsAt, event.endsAt, locale)}
          </time>
        </p>
        <p className="font-medium">{price}</p>
        {ticketUrl ? (
          <Button asChild>
            <a href={ticketUrl} rel="noopener noreferrer" target="_blank">
              {t(locale, "events.tickets")}
            </a>
          </Button>
        ) : null}
      </header>
      {event.summary ? <p className="text-lg">{event.summary}</p> : null}
      {event.description ? <RichText content={event.description} /> : null}
      {event.venue ? (
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">{t(locale, "events.venue")}</h2>
          <p>
            <Link
              href={`/${locale}/venues/${event.venue.slug}`}
              className="underline"
            >
              {event.venue.name}
            </Link>
            {address
              ? `, ${address.city}${address.street ? `, ${address.street}` : ""}`
              : ""}
          </p>
          {typeof address?.lat === "number" &&
          typeof address.lng === "number" ? (
            <iframe
              title={event.venue.name}
              src={osmEmbedUrl(address.lat, address.lng)}
              loading="lazy"
              sandbox="allow-scripts"
              referrerPolicy="no-referrer"
              className="h-72 w-full rounded-lg border"
            />
          ) : null}
        </section>
      ) : null}
    </article>
  );
}

export async function getEventSeo(slug: string, locale: Locale) {
  const event = await getEventBySlug(slug, locale);
  if (!event) return null;
  const image = event.seo?.shareImage ?? event.cover;
  return {
    title: event.seo?.metaTitle ?? event.title,
    description: event.seo?.metaDescription ?? event.summary ?? undefined,
    image: image ? mediaUrl(image.url) : undefined,
  };
}
