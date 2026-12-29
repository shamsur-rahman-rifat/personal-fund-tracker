import { SummaryCardsSkeleton, ChartSkeleton } from "@/components/ui/SkeletonLoader";

export default function ReportsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SummaryCardsSkeleton />
      <ChartSkeleton height="h-64" />
      <ChartSkeleton height="h-64" />
    </div>
  );
}
