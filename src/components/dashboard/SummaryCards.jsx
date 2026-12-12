import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowLeftRight,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { formatCurrency } from "@/utils/formatters";
import { cn } from "@/lib/utils";

/**
 * Summary metrics with Available Fund as the primary focal point
 */
export default function SummaryCards({
  totalIncome = 0,
  totalExpense = 0,
  availableFund = 0,
  totalTransactions = 0,
}) {
  const isPositive = availableFund >= 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Primary Focal Card: Available Fund */}
      <div
        className={cn(
          "lg:col-span-5 card p-5 sm:p-6 flex flex-col justify-between",
          isPositive
            ? "bg-teal-50/40 border-teal-200/90"
            : "bg-rose-50/40 border-rose-200/90"
        )}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Available Fund
            </p>
            <p
              className={cn(
                "text-3xl font-display font-bold tracking-tight tabular-nums mt-1",
                isPositive ? "text-teal-800" : "text-rose-800"
              )}
            >
              {formatCurrency(availableFund)}
            </p>
          </div>
          <div
            className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
              isPositive ? "bg-teal-700 text-white" : "bg-rose-600 text-white"
            )}
          >
            <Wallet className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200/70">
          <span
            className={cn(
              "text-xs font-semibold inline-flex items-center gap-1.5",
              isPositive ? "text-emerald-800" : "text-rose-800"
            )}
          >
            {isPositive ? (
              <>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Healthy net balance
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                Expenses exceed income
              </>
            )}
          </span>
          <span className="text-xs text-slate-600 tabular-nums">
            {totalTransactions.toLocaleString()} entries
          </span>
        </div>
      </div>

      {/* Supporting Metrics */}
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-slate-600">Total Cash In</p>
            <span className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="text-2xl font-bold tracking-tight tabular-nums text-slate-900">
            {formatCurrency(totalIncome)}
          </p>
        </div>

        <div className="card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-slate-600">Total Cash Out</p>
            <span className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="text-2xl font-bold tracking-tight tabular-nums text-slate-900">
            {formatCurrency(totalExpense)}
          </p>
        </div>

        <div className="card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-slate-600">Transactions</p>
            <span className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center">
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="text-2xl font-bold tracking-tight tabular-nums text-slate-900">
            {totalTransactions.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
