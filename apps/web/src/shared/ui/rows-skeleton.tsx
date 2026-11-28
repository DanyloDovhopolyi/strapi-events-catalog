/** Placeholder with the same silhouette as the event rows, so the page does not jump when data arrives. */
export function RowsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <ul aria-hidden className="flex flex-col gap-3">
      {Array.from({ length: count }, (_, i) => (
        <li
          key={i}
          className="h-28 animate-pulse rounded-xl border bg-card motion-reduce:animate-none"
        />
      ))}
    </ul>
  );
}
