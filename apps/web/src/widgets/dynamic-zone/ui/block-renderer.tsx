import Link from "next/link";
import { Suspense } from "react";

import { EventCard, listEvents } from "@/entities/event";
import type { Block } from "@/entities/homepage";
import type { Locale } from "@/shared/config";
import { assertNever, safeInternalPath } from "@/shared/lib";
import { Button } from "@/shared/ui/button";
import { RichText } from "@/shared/ui/rich-text";
import { RowsSkeleton } from "@/shared/ui/rows-skeleton";

async function UpcomingEventRows({
  limit,
  locale,
}: {
  limit: number;
  locale: Locale;
}) {
  const { events } = await listEvents({}, locale);
  return (
    <ul className="flex flex-col gap-3">
      {events.slice(0, limit).map((event) => (
        <li key={event.documentId}>
          <EventCard event={event} locale={locale} />
        </li>
      ))}
    </ul>
  );
}

/** Maps a Strapi dynamic-zone `__component` to a React component. Exhaustive: a new block must be handled here. */
export function BlockRenderer({
  block,
  locale,
  index,
}: {
  block: Block;
  locale: Locale;
  index: number;
}) {
  switch (block.__component) {
    case "blocks.hero": {
      const href = safeInternalPath(block.ctaUrl);
      return (
        <section className="flex flex-col items-start gap-5 py-6 sm:py-12">
          <h1 className="max-w-[18ch] font-display text-[clamp(2rem,1rem+4.5vw,4rem)] leading-[1.05] font-semibold">
            {block.title}
          </h1>
          {block.subtitle ? (
            <p className="max-w-[48ch] text-lg text-muted-foreground">
              {block.subtitle}
            </p>
          ) : null}
          {href && block.ctaLabel ? (
            <Button asChild size="lg">
              <Link href={href}>{block.ctaLabel}</Link>
            </Button>
          ) : null}
        </section>
      );
    }
    case "blocks.rich-text":
      return <RichText content={block.body} />;
    case "blocks.upcoming-events": {
      const headingId = `upcoming-${index}`;
      return (
        <section aria-labelledby={headingId} className="flex flex-col gap-4">
          <h2 id={headingId} className="font-display text-2xl font-semibold">
            {block.title}
          </h2>
          {/* Streams in on its own: the hero above does not wait for the events request. */}
          <Suspense fallback={<RowsSkeleton count={block.limit ?? 4} />}>
            <UpcomingEventRows limit={block.limit ?? 6} locale={locale} />
          </Suspense>
        </section>
      );
    }
    case "blocks.faq": {
      const headingId = `faq-${index}`;
      return (
        <section
          aria-labelledby={block.title ? headingId : undefined}
          aria-label={block.title ? undefined : "FAQ"}
          className="flex flex-col gap-3"
        >
          {block.title ? (
            <h2 id={headingId} className="font-display text-2xl font-semibold">
              {block.title}
            </h2>
          ) : null}
          {block.items.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border bg-card px-5 py-4"
            >
              {/* No heading inside <summary>: screen readers drop it. */}
              <summary className="summary-marker flex cursor-pointer items-center gap-3 font-medium">
                <span
                  aria-hidden
                  className="size-2 shrink-0 -rotate-45 border-e-2 border-b-2 transition-transform group-open:rotate-45 motion-reduce:transition-none"
                />
                {item.question}
              </summary>
              <p className="mt-3 max-w-[60ch] ps-5 text-muted-foreground">
                {item.answer}
              </p>
            </details>
          ))}
        </section>
      );
    }
    default:
      return assertNever(block);
  }
}
