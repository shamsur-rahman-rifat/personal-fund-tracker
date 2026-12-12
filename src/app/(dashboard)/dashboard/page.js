import { Suspense } from "react";
import { getDashboardData } from "@/actions/transactions";
import { getUserPlatforms } from "@/actions/platforms";
import SummaryCards from "@/components/dashboard/SummaryCards";
import IncomeExpenseChart from "@/components/dashboard/IncomeExpenseChart";
import PlatformPieChart from "@/components/dashboard/PlatformPieChart";
import FundTrendChart from "@/components/dashboard/FundTrendChart";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import {
  SummaryCardsSkeleton,
  ChartSkeleton,
  TableSkeleton,
} from "@/components/ui/SkeletonLoader";
import AddTransactionButton from "@/components/transactions/AddTransactionButton";

export const metadata = {
  title: "Dashboard",
};

// Force dynamic rendering since data is user-specific
export const dynamic = "force-dynamic";

/**
 * Main Dashboard Page (Server Component)
 * Fetches all dashboard data server-side for performance
 */
export default async function DashboardPage() {
  const [result, platformsResult] = await Promise.all([
    getDashboardData(),
    getUserPlatforms(),
  ]);
  const platforms = platformsResult.data || [];

  if (!result.success) {
    return (
      <div className="card p-8 text-center max-w-md mx-auto mt-8">
        <p className="text-rose-700 font-semibold">Failed to load dashboard</p>
        <p className="text-slate-600 text-sm mt-1">{result.message}</p>
      </div>
    );
  }

  const {
    totalIncome,
    totalExpense,
    availableFund,
    totalTransactions,
    recentTransactions,
    monthlyData,
    platformData,
    allTransactions,
  } = result.data;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Financial Overview
          </h2>
          <p className="text-slate-600 text-sm mt-0.5">
            Track your income, expenses, and fund flow
          </p>
        </div>
        <AddTransactionButton platforms={platforms} />
      </div>

      {/* Summary Cards */}
      <SummaryCards
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        availableFund={availableFund}
        totalTransactions={totalTransactions}
      />

      {/* Fund Trend & Platform Distribution Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7">
          <FundTrendChart allTransactions={allTransactions} />
        </div>
        <div className="lg:col-span-5">
          <PlatformPieChart platformData={platformData} platforms={platforms} />
        </div>
      </div>

      {/* Income vs Expense (Last 12 Months) */}
      <IncomeExpenseChart monthlyData={monthlyData} />

      {/* Recent Transactions */}
      <RecentTransactions transactions={recentTransactions} />
    </div>
  );
}
