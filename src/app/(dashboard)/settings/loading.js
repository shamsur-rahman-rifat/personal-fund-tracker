import { Skeleton } from "@/components/ui/SkeletonLoader";

export default function SettingsLoading() {
  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <Skeleton className="h-8 w-28" />
      <div className="card p-4 flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-44" />
        </div>
      </div>
      <div className="card p-5 space-y-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
    </div>
  );
}
