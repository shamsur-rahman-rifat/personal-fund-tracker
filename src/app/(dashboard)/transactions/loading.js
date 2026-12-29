import { Skeleton, TableSkeleton } from "@/components/ui/SkeletonLoader";

export default function TransactionsLoading() {
  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>
      <Skeleton className="h-12 w-full rounded-xl" />
      <TableSkeleton rows={8} />
    </div>
  );
}
