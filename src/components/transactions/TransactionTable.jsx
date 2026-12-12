"use client";

import { useState } from "react";
import { Pencil, Trash2, ArrowUpRight, ArrowDownRight, ArrowLeftRight } from "lucide-react";
import { formatCurrency, formatDate, truncateText } from "@/utils/formatters";
import Modal from "@/components/ui/Modal";
import TransactionForm from "@/components/transactions/TransactionForm";
import DeleteModal from "@/components/transactions/DeleteModal";
import EmptyState from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

export default function TransactionTable({ transactions = [], platforms }) {
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  if (transactions.length === 0) {
    return (
      <div className="card">
        <EmptyState
          icon={ArrowLeftRight}
          title="No transactions found"
          description="Try adjusting your filters or add a new transaction to get started."
        />
      </div>
    );
  }

  return (
    <>
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="table-th">Date</th>
                <th className="table-th">Type</th>
                <th className="table-th">Platform</th>
                <th className="table-th">Note</th>
                <th className="table-th text-right">Amount</th>
                <th className="table-th text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => (
                <tr key={tx._id} className="hover:bg-slate-50 transition-colors group">
                  <td className="table-td whitespace-nowrap text-slate-800">
                    {formatDate(tx.transactionDate, { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="table-td">
                    <span className={cn("gap-1", tx.type === "income" ? "badge-income" : "badge-expense")}>
                      {tx.type === "income" ? (
                        <ArrowUpRight className="w-3 h-3" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3" />
                      )}
                      {tx.type === "income" ? "Income" : "Expense"}
                    </span>
                  </td>
                  <td className="table-td">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-600">
                      {tx.platform}
                    </span>
                  </td>
                  <td className="table-td text-slate-600 max-w-xs">
                    {truncateText(tx.note, 40) || (
                      <span className="text-slate-500 italic text-xs">No note</span>
                    )}
                  </td>
                  <td className={cn(
                    "table-td text-right font-semibold whitespace-nowrap tabular-nums",
                    tx.type === "income" ? "text-emerald-700" : "text-rose-700"
                  )}>
                    {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                  </td>
                  <td className="table-td">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingTransaction(tx)}
                        aria-label="Edit transaction"
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:text-teal-800 hover:bg-teal-50 transition-colors"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(tx._id)}
                        aria-label="Delete transaction"
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!editingTransaction} onClose={() => setEditingTransaction(null)} title="Edit Transaction" size="sm">
        {editingTransaction && (
          <TransactionForm
            transaction={editingTransaction}
            platforms={platforms}
            onSuccess={() => setEditingTransaction(null)}
            onCancel={() => setEditingTransaction(null)}
          />
        )}
      </Modal>

      <DeleteModal transactionId={deletingId} isOpen={!!deletingId} onClose={() => setDeletingId(null)} />
    </>
  );
}
