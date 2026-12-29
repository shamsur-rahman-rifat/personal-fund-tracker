import {
  SummaryCardsSkeleton,
  ChartSkeleton,
  TableSkeleton,
} from "@/components/ui/SkeletonLoader";

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SummaryCardsSkeleton />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartSkeleton />
        </div>
        <div className="lg:col-span-5">
          <ChartSkeleton />
        </div>
      </div>
      <ChartSkeleton height="h-80" />
      <TableSkeleton />
    </div>
  );
}
