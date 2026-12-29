import { Skeleton } from "@/components/ui/SkeletonLoader";

export default function PlatformsLoading() {
  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <Skeleton className="h-8 w-32" />
      <div className="card p-5 space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-20 ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}
