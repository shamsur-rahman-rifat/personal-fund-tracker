"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Calendar } from "lucide-react";
import { DATE_RANGES } from "@/constants";
import { getDateRange, formatDateForInput } from "@/utils/formatters";
import { cn } from "@/lib/utils";

/**
 * Date range selector for reports page
 * Updates URL searchParams on selection
 */
export default function DateRangeSelector() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentRange = searchParams.get("range") || "this_month";
  const currentStartDate = searchParams.get("startDate") || "";
  const currentEndDate = searchParams.get("endDate") || "";
  const isCustom = currentRange === "custom";

  const applyPreset = (range) => {
    const params = new URLSearchParams();
    params.set("range", range);

    if (range !== "custom") {
      const { startDate, endDate } = getDateRange(range);
      if (startDate) params.set("startDate", formatDateForInput(startDate));
      if (endDate) params.set("endDate", formatDateForInput(endDate));
    }

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const applyCustomRange = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("range", "custom");
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <Calendar className="w-4 h-4 text-slate-400" />
        <span className="text-sm font-medium text-slate-700">
          Date Range
        </span>
        {isPending && (
          <span className="ml-auto text-xs text-teal-500 animate-pulse">
            Loading...
          </span>
        )}
      </div>

      {/* Preset buttons */}
      <div className="flex flex-wrap gap-2 mb-3">
        {DATE_RANGES.map((range) => (
          <button
            key={range.value}
            onClick={() => applyPreset(range.value)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200",
              currentRange === range.value
                ? "bg-teal-500 text-white shadow-sm shadow-teal-500/20"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            {range.label}
          </button>
        ))}
      </div>

      {/* Custom date inputs */}
      {isCustom && (
        <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-slate-200">
          <div className="flex-1">
            <label className="label-base text-xs">From</label>
            <input
              type="date"
              value={currentStartDate}
              onChange={(e) => applyCustomRange("startDate", e.target.value)}
              className="input-base text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="label-base text-xs">To</label>
            <input
              type="date"
              value={currentEndDate}
              min={currentStartDate}
              onChange={(e) => applyCustomRange("endDate", e.target.value)}
              className="input-base text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
}
