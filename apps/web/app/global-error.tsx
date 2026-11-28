"use client";

import { useEffect } from "react";

import Link from "next/link";

import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import { StatusTicket } from "@/shared/ui/status-ticket";

import { onest, unbounded } from "./fonts";
import "./globals.css";

/** Last-resort boundary: an error in the locale layout itself. Replaces the whole document. */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // oxlint-disable-next-line no-console -- the place to hook an error tracker
    console.error(error);
  }, [error]);

  return (
    <html
      lang="uk"
      className={cn("h-full antialiased", onest.variable, unbounded.variable)}
    >
      <body className="flex min-h-full flex-col justify-center px-4">
        <title>Сайт не завантажився | Каталог подій</title>
        <main role="alert">
          <StatusTicket
            code="!"
            title="Сайт не завантажився"
            text="Сталася помилка на сервері. Спробуйте ще раз або поверніться пізніше."
          >
            <Button onClick={retry}>Спробувати ще раз</Button>
            <Button asChild variant="ghost">
              <Link href="/uk">На головну</Link>
            </Button>
          </StatusTicket>
          <p
            lang="en"
            className="mt-2 text-center text-sm text-muted-foreground"
          >
            The site failed to load. Try again or come back later.
          </p>
        </main>
      </body>
    </html>
  );
}
