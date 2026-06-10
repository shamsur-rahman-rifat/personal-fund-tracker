"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { Search, X } from "lucide-react";
import { PLATFORMS, TRANSACTION_TYPES } from "@/constants";

export default function TransactionFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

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
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text" placeholder="Search by note or platform..."
              defaultValue={currentSearch}
              onChange={(e) => {
                const val = e.target.value;
                clearTimeout(window._searchTimer);
                window._searchTimer = setTimeout(() => updateParam("search", val), 500);
              }}
              className="input-base pl-9"
            />
          </div>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-3 py-2.5 text-sm text-slate-500 hover:text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
        </div>

        {/* Filter row */}
        <div className="flex flex-wrap gap-2">
          <select value={currentType} onChange={(e) => updateParam("type", e.target.value)} className="input-base w-auto flex-none text-sm">
            <option value="">All Types</option>
            {TRANSACTION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>

          <select value={currentPlatform} onChange={(e) => updateParam("platform", e.target.value)} className="input-base w-auto flex-none text-sm">
            <option value="">All Platforms</option>
            {PLATFORMS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>

          <div className="flex items-center gap-2">
            <input type="date" value={currentStartDate} onChange={(e) => updateParam("startDate", e.target.value)} className="input-base w-auto flex-none text-sm" />
            <span className="text-slate-400 text-sm">–</span>
            <input type="date" value={currentEndDate} min={currentStartDate} onChange={(e) => updateParam("endDate", e.target.value)} className="input-base w-auto flex-none text-sm" />
          </div>
        </div>

        {/* Active chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-1.5">
            {currentType     && <FilterChip label={`Type: ${currentType}`}           onRemove={() => updateParam("type", "")} />}
            {currentPlatform && <FilterChip label={`Platform: ${currentPlatform}`}   onRemove={() => updateParam("platform", "")} />}
            {currentSearch   && <FilterChip label={`Search: "${currentSearch}"`}     onRemove={() => updateParam("search", "")} />}
            {currentStartDate && <FilterChip label={`From: ${currentStartDate}`}     onRemove={() => updateParam("startDate", "")} />}
            {currentEndDate  && <FilterChip label={`To: ${currentEndDate}`}          onRemove={() => updateParam("endDate", "")} />}
          </div>
        )}
      </div>
      {isPending && <div className="mt-2 h-0.5 bg-teal-500 rounded-full animate-pulse" />}
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
      {label}
      <button onClick={onRemove} className="ml-0.5 hover:text-teal-900"><X className="w-3 h-3" /></button>
    </span>
  );
}
