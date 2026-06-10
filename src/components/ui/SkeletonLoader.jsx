import { cn } from "@/lib/utils";

export function Skeleton({ className }) {
  return <div className={cn("skeleton", className)} />;
}

export function SummaryCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="card p-5">
          <div className="flex justify-between mb-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-9 rounded-xl" />
          </div>
          <Skeleton className="h-8 w-32 mb-2" />
          <Skeleton className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ height = "h-64" }) {
  return (
    <div className={cn("card p-5", height)}>
      <Skeleton className="h-5 w-36 mb-4" />
      <Skeleton className="h-full w-full rounded-lg" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="card overflow-hidden">
      <div className="p-5 border-b border-slate-100">
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="divide-y divide-slate-100">
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="px-5 py-4 flex items-center gap-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-4 w-20 ml-auto" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}
