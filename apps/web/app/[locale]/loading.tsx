import { RowsSkeleton } from "@/shared/ui/rows-skeleton";

export default function Loading() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="h-9 w-1/3 animate-pulse rounded bg-card motion-reduce:animate-none" />
      <RowsSkeleton count={5} />
    </div>
  );
}
