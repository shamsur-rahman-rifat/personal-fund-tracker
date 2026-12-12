import { Suspense } from "react";
import { getReportData } from "@/actions/transactions";
import { getUserPlatforms } from "@/actions/platforms";
import { getDateRange, formatDateForInput } from "@/utils/formatters";
import FinancialSummary from "@/components/reports/FinancialSummary";
import DateRangeSelector from "@/components/reports/DateRangeSelector";
import PlatformBreakdown from "@/components/reports/PlatformBreakdown";
import DailyTrendChart from "@/components/reports/DailyTrendChart";
import ExportButtons from "@/components/reports/ExportButtons";
import { SummaryCardsSkeleton, ChartSkeleton } from "@/components/ui/SkeletonLoader";

export const metadata = { title: "Reports" };
export const dynamic = "force-dynamic";

/**
 * Reports Page (Server Component)
 * Supports preset and custom date ranges via searchParams
 */
export default async function ReportsPage({ searchParams }) {
  const params = await searchParams;
  const range = params?.range || "this_month";
  let startDate = params?.startDate || "";
  let endDate = params?.endDate || "";

  // Apply preset date range if not custom
  if (range !== "custom") {
    const dates = getDateRange(range);
    if (dates.startDate) startDate = formatDateForInput(dates.startDate);
    if (dates.endDate) endDate = formatDateForInput(dates.endDate);
  }

  const [result, platformsResult] = await Promise.all([
    getReportData({ startDate, endDate }),
    getUserPlatforms(),
  ]);
  const platforms = platformsResult.data || [];
  const { summaryData = [], platformBreakdown = [], dailyData = [], allTransactions = [] } =
    result.data || {};

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Reports</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Financial analysis and insights
          </p>
        </div>
        <ExportButtons transactions={allTransactions} />
      </div>

      {/* Date Range Selector */}
      <Suspense>
        <DateRangeSelector />
      </Suspense>

      {/* Financial Summary */}
      {result.success ? (
        <>
          <FinancialSummary summaryData={summaryData} />
          <DailyTrendChart dailyData={dailyData} />
          <PlatformBreakdown platformBreakdown={platformBreakdown} platforms={platforms} />
        </>
      ) : (
        <div className="card p-8 text-center">
          <p className="text-rose-500 font-medium">Failed to load report data</p>
          <p className="text-slate-500 text-sm mt-1">{result.message}</p>
        </div>
      )}
    </div>
  );
}
