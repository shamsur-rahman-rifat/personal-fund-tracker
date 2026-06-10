import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowLeftRight,
} from "lucide-react";
import { MetricCard } from "@/components/ui/Card";
import { formatCurrency } from "@/utils/formatters";
import { cn } from "@/lib/utils";

/**
 * Summary cards showing key financial metrics
 */
export default function SummaryCards({
  totalIncome = 0,
  totalExpense = 0,
  availableFund = 0,
  totalTransactions = 0,
}) {
  const isPositive = availableFund >= 0;

  const cards = [
    {
      title: "Total Cash In",
      value: formatCurrency(totalIncome),
      icon: TrendingUp,
      colorClass: "bg-emerald-500",
    },
    {
      title: "Total Cash Out",
      value: formatCurrency(totalExpense),
      icon: TrendingDown,
      colorClass: "bg-rose-500",
    },
    {
      title: "Available Fund",
      value: formatCurrency(availableFund),
      icon: Wallet,
      colorClass: isPositive ? "bg-teal-500" : "bg-amber-500",
      valueClassName: isPositive
        ? "text-teal-600"
        : "text-rose-600",
    },
    {
      title: "Total Transactions",
      value: totalTransactions.toLocaleString(),
      icon: ArrowLeftRight,
      colorClass: "bg-violet-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.title} className="card p-5 card-hover">
          <div className="flex items-start justify-between mb-3">
            <p className="text-sm font-medium text-slate-500">
              {card.title}
            </p>
            <div
              className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center",
                card.colorClass
              )}
            >
              <card.icon className="w-5 h-5 text-white" />
            </div>
          </div>
          <p
            className={cn(
              "text-2xl font-bold tracking-tight",
              card.valueClassName ||
                "text-slate-900"
            )}
          >
            {card.value}
          </p>
          {card.title === "Available Fund" && (
            <p className="mt-1 text-xs text-slate-500">
              {isPositive ? "✓ Healthy balance" : "⚠ Negative balance"}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
