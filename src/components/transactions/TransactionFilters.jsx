"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useRef, useTransition } from "react";
import { Search, X } from "lucide-react";
import { DEFAULT_PLATFORMS, TRANSACTION_TYPES } from "@/constants";

export default function TransactionFilters({ platforms = DEFAULT_PLATFORMS }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const searchTimerRef = useRef(null);

  const currentType      = searchParams.get("type") || "";
  const currentPlatform  = searchParams.get("platform") || "";
  const currentSearch    = searchParams.get("search") || "";
  const currentStartDate = searchParams.get("startDate") || "";
  const currentEndDate   = searchParams.get("endDate") || "";

  const updateParam = useCallback((key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    value ? params.set(key, value) : params.delete(key);
    params.set("page", "1");
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  }, [pathname, router, searchParams]);

  const clearFilters = useCallback(() => {
    startTransition(() => router.push(pathname));
  }, [pathname, router]);

  const hasActiveFilters = currentType || currentPlatform || currentSearch || currentStartDate || currentEndDate;

  return (
    <div className="card p-4">
      <div className="flex flex-col gap-3">
        {/* Search row */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search transactions by note or platform"
              placeholder="Search by note or platform..."
              defaultValue={currentSearch}
              onChange={(e) => {
                const val = e.target.value;
                if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
                searchTimerRef.current = setTimeout(() => updateParam("search", val), 450);
              }}
              className="input-base pl-9"
            />
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-3 min-h-[42px] text-sm font-medium text-slate-700 hover:text-slate-900 border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
        </div>

        {/* Filter row */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by transaction type"
            value={currentType}
            onChange={(e) => updateParam("type", e.target.value)}
            className="input-base w-full sm:w-auto flex-none text-sm"
          >
            <option value="">All Types</option>
            {TRANSACTION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>

          <select
            aria-label="Filter by platform"
            value={currentPlatform}
            onChange={(e) => updateParam("platform", e.target.value)}
            className="input-base w-full sm:w-auto flex-none text-sm"
          >
            <option value="">All Platforms</option>
            {(platforms?.length ? platforms : DEFAULT_PLATFORMS).map((p) => (
              <option key={p._id || p.value} value={p.value}>{p.label}</option>
            ))}
            {currentPlatform &&
              !(platforms || DEFAULT_PLATFORMS).some((p) => p.value === currentPlatform) && (
                <option value={currentPlatform}>{currentPlatform}</option>
              )}
          </select>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <input
              type="date"
              aria-label="Start date"
              value={currentStartDate}
              onChange={(e) => updateParam("startDate", e.target.value)}
              className="input-base flex-1 sm:w-auto sm:flex-none text-sm min-w-0"
            />
            <span className="text-slate-500 text-sm" aria-hidden="true">to</span>
            <input
              type="date"
              aria-label="End date"
              value={currentEndDate}
              min={currentStartDate}
              onChange={(e) => updateParam("endDate", e.target.value)}
              className="input-base flex-1 sm:w-auto sm:flex-none text-sm min-w-0"
            />
          </div>
        </div>

        {/* Active chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-1.5">
            {currentType      && <FilterChip label={`Type: ${currentType}`}           onRemove={() => updateParam("type", "")} />}
            {currentPlatform  && <FilterChip label={`Platform: ${currentPlatform}`}   onRemove={() => updateParam("platform", "")} />}
            {currentSearch    && <FilterChip label={`Search: "${currentSearch}"`}     onRemove={() => updateParam("search", "")} />}
            {currentStartDate && <FilterChip label={`From: ${currentStartDate}`}      onRemove={() => updateParam("startDate", "")} />}
            {currentEndDate   && <FilterChip label={`To: ${currentEndDate}`}          onRemove={() => updateParam("endDate", "")} />}
          </div>
        )}
      </div>
      {isPending && <div className="mt-2 h-0.5 bg-teal-700 rounded-full animate-pulse" />}
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="ml-0.5 p-0.5 rounded hover:bg-teal-100 hover:text-teal-900"
      >
        <X className="w-3 h-3" aria-hidden="true" />
      </button>
    </span>
  );
}
