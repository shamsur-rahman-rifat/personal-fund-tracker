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
      iconBox: "bg-emerald-50 border border-emerald-200 text-emerald-700",
      text: "text-emerald-700",
    },
    {
      label: "Total Expense",
      value: formatCurrency(expenseData.total),
      sub: `${expenseData.count} transactions · Avg ${formatCurrency(expenseData.avgAmount)}`,
      icon: TrendingDown,
      iconBox: "bg-rose-50 border border-rose-200 text-rose-700",
      text: "text-rose-700",
    },
    {
      label: "Net Balance",
      value: formatCurrency(Math.abs(netBalance)),
      sub: isPositive ? "Net positive cash flow" : "Expenses exceed income",
      icon: Scale,
      iconBox: isPositive
        ? "bg-teal-50 border border-teal-200 text-teal-800"
        : "bg-rose-50 border border-rose-200 text-rose-700",
      text: isPositive ? "text-teal-800" : "text-rose-700",
      prefix: isPositive ? "+" : "-",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <p className="text-sm font-medium text-slate-600">{card.label}</p>
            <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", card.iconBox)}>
              <card.icon className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className={cn("text-2xl font-bold tracking-tight tabular-nums", card.text)}>
            {card.prefix || ""}{card.value}
          </p>
          <p className="mt-1 text-xs text-slate-600">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
