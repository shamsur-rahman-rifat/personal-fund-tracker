import { TrendingUp, TrendingDown, Scale } from "lucide-react";
import { formatCurrency } from "@/utils/formatters";
import { cn } from "@/lib/utils";

export default function FinancialSummary({ summaryData = [] }) {
  const incomeData  = summaryData.find((d) => d._id === "income")  || { total: 0, count: 0, avgAmount: 0 };
  const expenseData = summaryData.find((d) => d._id === "expense") || { total: 0, count: 0, avgAmount: 0 };
  const netBalance  = incomeData.total - expenseData.total;
  const isPositive  = netBalance >= 0;

  const cards = [
    {
      label: "Total Income",
      value: formatCurrency(incomeData.total),
      sub: `${incomeData.count} transactions · Avg ${formatCurrency(incomeData.avgAmount)}`,
      icon: TrendingUp,
      bg: "bg-emerald-500",
      text: "text-emerald-600",
    },
    {
      label: "Total Expense",
      value: formatCurrency(expenseData.total),
      sub: `${expenseData.count} transactions · Avg ${formatCurrency(expenseData.avgAmount)}`,
      icon: TrendingDown,
      bg: "bg-rose-500",
      text: "text-rose-600",
    },
    {
      label: "Net Balance",
      value: formatCurrency(Math.abs(netBalance)),
      sub: isPositive ? "You're in the green!" : "Expenses exceed income",
      icon: Scale,
      bg: isPositive ? "bg-teal-500" : "bg-amber-500",
      text: isPositive ? "text-teal-600" : "text-amber-600",
      prefix: isPositive ? "+" : "-",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", card.bg)}>
              <card.icon className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className={cn("text-2xl font-bold tracking-tight", card.text)}>
            {card.prefix || ""}{card.value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
