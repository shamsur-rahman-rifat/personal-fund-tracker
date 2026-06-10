import { Suspense } from "react";
import { getDashboardData } from "@/actions/transactions";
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
  const result = await getDashboardData();

  if (!result.success) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <p className="text-rose-500 font-medium">Failed to load dashboard</p>
          <p className="text-slate-500 text-sm mt-1">{result.message}</p>
        </div>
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
          <p className="text-slate-500 text-sm mt-0.5">
            Track your income, expenses, and fund flow
          </p>
        </div>
        <AddTransactionButton />
      </div>

      {/* Summary Cards */}
      <SummaryCards
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        availableFund={availableFund}
        totalTransactions={totalTransactions}
      />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <IncomeExpenseChart monthlyData={monthlyData} />
        <PlatformPieChart platformData={platformData} />
      </div>

      {/* Fund Trend */}
      <FundTrendChart allTransactions={allTransactions} />

      {/* Recent Transactions */}
      <RecentTransactions transactions={recentTransactions} />
    </div>
  );
}
