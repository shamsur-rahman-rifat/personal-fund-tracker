"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { transactionSchema } from "@/utils/validations";
import { createTransaction, updateTransaction } from "@/actions/transactions";
import { DEFAULT_PLATFORMS, TRANSACTION_TYPES } from "@/constants";
import { formatDateForInput } from "@/utils/formatters";
import Button from "@/components/ui/Button";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TransactionForm({
  transaction = null,
  platforms = DEFAULT_PLATFORMS,
  onSuccess,
  onCancel,
}) {
  const [serverError, setServerError] = useState("");
  const router = useRouter();
  const isEditing = !!transaction;

  const platformList = platforms?.length ? platforms : DEFAULT_PLATFORMS;
  const hasExistingPlatform =
    transaction?.platform &&
    platformList.some((p) => p.value === transaction.platform);
  const options = hasExistingPlatform || !transaction?.platform
    ? platformList
    : [
        ...platformList,
        { value: transaction.platform, label: transaction.platform, icon: "💳" },
      ];

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: transaction?.type || "income",
      amount: transaction?.amount?.toString() || "",
      platform: transaction?.platform || "",
      transactionDate: transaction?.transactionDate
        ? formatDateForInput(transaction.transactionDate)
        : formatDateForInput(new Date()),
      note: transaction?.note || "",
    },
  });

  const selectedType = watch("type");

  const onSubmit = async (data) => {
    setServerError("");
    try {
      const result = isEditing
        ? await updateTransaction(transaction._id, data)
        : await createTransaction(data);
      if (result.success) { onSuccess?.(result.data); router.refresh(); }
      else setServerError(result.message || "Something went wrong");
    } catch { setServerError("An unexpected error occurred. Please try again."); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
          {serverError}
        </div>
      )}

      {/* Type */}
      <div>
        <label className="label-base">Transaction Type</label>
        <div className="grid grid-cols-2 gap-2">
          {TRANSACTION_TYPES.map((type) => (
            <label
              key={type.value}
              className={cn(
                "flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border-2 cursor-pointer transition-colors duration-150",
                selectedType === type.value
                  ? type.value === "income"
                    ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                    : "border-rose-600 bg-rose-50 text-rose-800"
                  : "border-slate-200 text-slate-700 hover:border-slate-300"
              )}
            >
              <input type="radio" value={type.value} {...register("type")} className="sr-only" />
              {type.value === "income" ? (
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="font-semibold text-sm">{type.label}</span>
            </label>
          ))}
        </div>
        {errors.type && <p className="mt-1 text-xs text-rose-700">{errors.type.message}</p>}
      </div>

      {/* Amount */}
      <div>
        <label htmlFor="amount" className="label-base">Amount (৳ BDT)</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 font-medium text-sm">৳</span>
          <input
            id="amount" type="number" step="0.01" min="0.01" placeholder="0.00"
            className={cn("input-base pl-8 tabular-nums", errors.amount && "border-rose-500")}
            {...register("amount")}
          />
        </div>
        {errors.amount && <p className="mt-1 text-xs text-rose-700">{errors.amount.message}</p>}
      </div>

      {/* Platform */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="platform" className="label-base mb-0">Platform</label>
          <Link
            href="/platforms"
            onClick={() => onCancel?.()}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            + Manage platforms
          </Link>
        </div>
        <select id="platform" className={cn("input-base", errors.platform && "border-rose-400")} {...register("platform")}>
          <option value="">Select a platform...</option>
          {options.map((p) => (
            <option key={p._id || p.value} value={p.value}>{p.icon} {p.label}</option>
          ))}
        </select>
        {errors.platform && <p className="mt-1 text-xs text-rose-500">{errors.platform.message}</p>}
      </div>

      {/* Date */}
      <div>
        <label htmlFor="transactionDate" className="label-base">Transaction Date</label>
        <input
          id="transactionDate" type="date" max={formatDateForInput(new Date())}
          className={cn("input-base", errors.transactionDate && "border-rose-400")}
          {...register("transactionDate")}
        />
        {errors.transactionDate && <p className="mt-1 text-xs text-rose-500">{errors.transactionDate.message}</p>}
      </div>

      {/* Note */}
      <div>
        <label htmlFor="note" className="label-base">
          Note <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="note" rows={3} placeholder="Add a description..."
          className={cn("input-base resize-none", errors.note && "border-rose-400")}
          {...register("note")}
        />
        {errors.note && <p className="mt-1 text-xs text-rose-500">{errors.note.message}</p>}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
        )}
        <Button
          type="submit" isLoading={isSubmitting} className="flex-1"
          variant={selectedType === "expense" ? "danger" : "primary"}
        >
          {isEditing ? "Update Transaction" : "Add Transaction"}
        </Button>
      </div>
    </form>
  );
}
