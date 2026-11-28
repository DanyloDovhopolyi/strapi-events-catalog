import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

interface StatusTicketProps {
  /** What goes on the stub instead of a date: "404", "!" */
  code: string;
  title: string;
  text: string;
  /** Links or buttons that tell the visitor where to go next. */
  children: ReactNode;
  className?: string;
}

/**
 * The site's ticket-stub motif for empty and error states: the stub carries the code,
 * the body explains what happened and offers the next step. One <h1> per page.
 */
export function StatusTicket({
  code,
  title,
  text,
  children,
  className,
}: StatusTicketProps) {
  return (
    <section
      className={cn(
        "mx-auto my-8 grid max-w-3xl overflow-hidden rounded-2xl border bg-card sm:my-16 sm:grid-cols-[minmax(9rem,auto)_1fr]",
        className,
      )}
    >
      <div
        aria-hidden
        className="flex items-center justify-center bg-primary px-8 py-8 text-primary-foreground sm:py-12"
      >
        <span className="font-display text-[clamp(3rem,2rem+4vw,5rem)] leading-none font-semibold tabular-nums">
          {code}
        </span>
      </div>
      <div className="stub-perforation flex flex-col items-start gap-4 p-6 sm:p-10">
        <h1 className="font-display text-[clamp(1.5rem,1.1rem+1.5vw,2.25rem)] leading-tight font-semibold">
          {title}
        </h1>
        <p className="max-w-[48ch] text-muted-foreground">{text}</p>
        <div className="flex flex-wrap items-center gap-3">{children}</div>
      </div>
    </section>
  );
}
