import Link from "next/link";

import { listEvents, EventCard } from "@/entities/event";
import type { Block } from "@/entities/homepage";
import type { Locale } from "@/shared/config";
import { assertNever, safeInternalPath } from "@/shared/lib";
import { Button } from "@/shared/ui/button";
import { RichText } from "@/shared/ui/rich-text";

async function UpcomingEvents({
  title,
  limit,
  locale,
}: {
  title: string;
  limit: number;
  locale: Locale;
}) {
  const { events } = await listEvents({}, locale);
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.slice(0, limit).map((event) => (
          <li key={event.documentId}>
            <EventCard event={event} locale={locale} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Maps a Strapi dynamic-zone `__component` to a React component. Exhaustive: a new block must be handled here. */
export function BlockRenderer({
  block,
  locale,
}: {
  block: Block;
  locale: Locale;
}) {
  switch (block.__component) {
    case "blocks.hero": {
      const href = safeInternalPath(block.ctaUrl);
      return (
        <section className="space-y-4 py-12">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {block.title}
          </h1>
          {block.subtitle ? (
            <p className="max-w-2xl text-lg text-muted-foreground">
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
    case "blocks.upcoming-events":
      return (
        <UpcomingEvents
          title={block.title}
          limit={block.limit ?? 6}
          locale={locale}
        />
      );
    case "blocks.faq":
      return (
        <section className="space-y-3">
          {block.title ? (
            <h2 className="text-2xl font-semibold">{block.title}</h2>
          ) : null}
          {block.items.map((item) => (
            <details key={item.question} className="rounded-md border p-4">
              <summary className="cursor-pointer font-medium">
                {item.question}
              </summary>
              <p className="mt-2 text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </section>
      );
    default:
      return assertNever(block);
  }
}
