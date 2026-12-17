import { Skeleton } from "@/components/ui/skeleton";

export function ProductCardSkeleton({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={`skeleton-${idx}`}
          className="flex flex-row gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3 sm:flex-col"
        >
          <Skeleton className="size-28 shrink-0 rounded-xl sm:aspect-[4/4.2] sm:h-auto sm:w-full" />
          <div className="flex flex-1 flex-col justify-between py-1">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>
        </div>
      ))}
    </>
  );
}
