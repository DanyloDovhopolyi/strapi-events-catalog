import Link from "next/link";
import { notFound } from "next/navigation";

import { DateStub, getEventBySlug } from "@/entities/event";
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
    <article className="flex flex-col gap-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <Link
        href={`/${locale}/events`}
        className="self-start text-sm text-muted-foreground underline-offset-4 hover:underline"
      >
        {t(locale, "events.back")}
      </Link>

      <header className="grid items-center gap-6 sm:grid-cols-[auto_1fr]">
        <div className="rounded-xl border bg-card px-8 py-6">
          <DateStub iso={event.startsAt} locale={locale} size="hero" />
        </div>
        <div className="flex flex-col items-start gap-3">
          {event.category ? (
            <Badge variant="secondary">{event.category.name}</Badge>
          ) : null}
          <h1 className="font-display text-[clamp(1.75rem,1.2rem+2.5vw,3rem)] leading-[1.1] font-semibold">
            {event.title}
          </h1>
          <p className="text-lg text-muted-foreground">
            {formatDateRange(event.startsAt, event.endsAt, locale)}
          </p>
          <p className="font-medium">{price}</p>
          {ticketUrl ? (
            <Button asChild size="lg">
              <a href={ticketUrl} rel="noopener noreferrer" target="_blank">
                {t(locale, "events.tickets")}
              </a>
            </Button>
          ) : null}
        </div>
      </header>

      {cover ? (
        <MediaImage
          src={cover}
          alt={event.cover?.alternativeText ?? ""}
          width={event.cover?.width}
          height={event.cover?.height}
          priority
          sizes="(min-width: 1152px) 1088px, 100vw"
          className="aspect-[21/9] w-full rounded-xl"
        />
      ) : null}

      <div className="flex max-w-[65ch] flex-col gap-4">
        {event.summary ? <p className="text-lg">{event.summary}</p> : null}
        {event.description ? <RichText content={event.description} /> : null}
      </div>

      {event.venue ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-xl font-semibold">
            {t(locale, "events.venue")}
          </h2>
          <p>
            <Link
              href={`/${locale}/venues/${event.venue.slug}`}
              className="underline underline-offset-4"
            >
              {event.venue.name}
            </Link>
            {address
              ? `, ${address.city}${address.street ? `, ${address.street}` : ""}`
              : ""}
          </p>
          {typeof address?.lat === "number" &&
          typeof address.lng === "number" ? (
            // No sandbox: a sandboxed frame gets an opaque origin and OSM rejects its tile requests (403).
            // The frame is cross-origin, so it cannot reach this page anyway.
            // oxlint-disable-next-line react/iframe-missing-sandbox
            <iframe
              title={event.venue.name}
              src={osmEmbedUrl(address.lat, address.lng)}
              loading="lazy"
              className="h-72 w-full rounded-xl border"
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
