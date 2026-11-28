import type { Locale } from "@/shared/config";
import { cn, formatDateParts } from "@/shared/lib";

interface DateStubProps {
  iso: string;
  locale: Locale;
  size?: "row" | "hero";
}

/** The day number is the loudest thing on an event row: people scan a list by date first. */
export function DateStub({ iso, locale, size = "row" }: DateStubProps) {
  const { day, month, weekday } = formatDateParts(iso, locale);
  return (
    <time
      dateTime={iso}
      className="flex flex-col items-center justify-center text-center leading-none"
    >
      <span
        className={cn(
          "font-display font-semibold tabular-nums",
          size === "hero"
            ? "text-[clamp(3.5rem,2rem+6vw,6rem)]"
            : "text-[clamp(1.75rem,1.2rem+1.5vw,2.5rem)]",
        )}
      >
        {day}
      </span>
      <span
        className={cn(
          "mt-1 font-medium",
          size === "hero" ? "text-xl" : "text-sm",
        )}
      >
        {month}
      </span>
      <span
        className={cn(
          "mt-0.5 text-muted-foreground",
          size === "hero" ? "text-base" : "text-xs",
        )}
      >
        {weekday}
      </span>
    </time>
  );
}
