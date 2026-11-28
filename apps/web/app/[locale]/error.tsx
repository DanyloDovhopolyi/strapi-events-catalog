"use client";

import { Button } from "@/shared/ui/button";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="space-y-4 py-12 text-center">
      <h1 className="text-2xl font-semibold">
        Something went wrong / Щось пішло не так
      </h1>
      <p className="text-muted-foreground">
        Could not load data. Please try again later. / Не вдалося завантажити
        дані.
      </p>
      <Button onClick={reset}>Try again / Спробувати ще раз</Button>
    </div>
  );
}
