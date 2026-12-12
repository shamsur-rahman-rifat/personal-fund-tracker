import Link from "next/link";
import { ArrowRight, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/Card";
import { formatCurrency, formatDate, truncateText } from "@/utils/formatters";
import { cn } from "@/lib/utils";

/**
 * Recent transactions table displayed on dashboard
 */
export default function RecentTransactions({ transactions = [] }) {
  return (
    <Card className="p-0 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
        <CardTitle>Recent Transactions</CardTitle>
        <Link
          href="/transactions"
          className="text-xs font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 py-1.5 px-2 -mr-2 rounded-lg hover:bg-teal-50 transition-colors"
        >
          View all
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="py-12 px-4 text-center">
          <p className="text-slate-600 text-sm">
            No transactions yet. Use Add Transaction above to record your first entry.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80">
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
                  <td className="table-td whitespace-nowrap text-slate-800">
                    {formatDate(tx.transactionDate, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="table-td">
                    <span
                      className={cn(
                        "gap-1",
                        tx.type === "income" ? "badge-income" : "badge-expense"
                      )}
                    >
                      {tx.type === "income" ? (
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3" aria-hidden="true" />
                      )}
                      {tx.type === "income" ? "Income" : "Expense"}
                    </span>
                  </td>
                  <td className="table-td">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                      {tx.platform}
                    </span>
                  </td>
                  <td className="table-td text-slate-600">
                    {truncateText(tx.note, 30) || (
                      <span className="text-slate-500 italic">
                        No note
                      </span>
                    )}
                  </td>
                  <td
                    className={cn(
                      "table-td text-right font-semibold whitespace-nowrap tabular-nums",
                      tx.type === "income"
                        ? "text-emerald-700"
                        : "text-rose-700"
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
