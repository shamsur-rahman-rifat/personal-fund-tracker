import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatCurrency, formatDate, truncateText } from "@/utils/formatters";
import { cn } from "@/lib/utils";

/**
 * Recent transactions table displayed on dashboard
 */
export default function RecentTransactions({ transactions = [] }) {
  return (
    <Card className="p-0 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <CardTitle>Recent Transactions</CardTitle>
        <Link
          href="/transactions"
          className="text-xs font-medium text-teal-600 hover:text-teal-700 flex items-center gap-1 transition-colors"
        >
          View all
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-slate-400 text-sm">
            No transactions yet. Add your first transaction!
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="table-th">Date</th>
                <th className="table-th">Type</th>
                <th className="table-th">Platform</th>
                <th className="table-th">Note</th>
                <th className="table-th text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => (
                <tr
                  key={tx._id}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="table-td whitespace-nowrap">
                    {formatDate(tx.transactionDate, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="table-td">
                    <span
                      className={cn(
                        tx.type === "income" ? "badge-income" : "badge-expense"
                      )}
                    >
                      {tx.type === "income" ? "↑ Income" : "↓ Expense"}
                    </span>
                  </td>
                  <td className="table-td">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                      {tx.platform}
                    </span>
                  </td>
                  <td className="table-td text-slate-500">
                    {truncateText(tx.note, 30) || (
                      <span className="text-slate-300 italic">
                        No note
                      </span>
                    )}
                  </td>
                  <td
                    className={cn(
                      "table-td text-right font-semibold whitespace-nowrap",
                      tx.type === "income"
                        ? "text-emerald-600"
                        : "text-rose-600"
                    )}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {formatCurrency(tx.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
