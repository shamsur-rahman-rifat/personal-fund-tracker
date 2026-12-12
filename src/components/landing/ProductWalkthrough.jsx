"use client";

import { useState } from "react";
import {
  Wallet,
  ArrowLeftRight,
  BarChart3,
  FileSpreadsheet,
  Plus,
  Search,
  Download,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Pencil,
  Trash2,
  Calendar,
  Lock,
  Smartphone,
  Landmark,
  Banknote,
  CreditCard,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: "platforms",
    title: "Set Up Your Wallets & Banks",
    shortTitle: "1. Platforms",
    icon: Wallet,
    summary:
      "Start with default Bangladeshi payment channels like Cash, bKash, DBBL, and AIBL, or add your own custom banks and mobile wallets with distinct colors and icons.",
    highlights: [
      "Add unlimited custom banks, MFS wallets, or cash drawers",
      "Edit names, icons, and chart colors anytime without losing history",
      "Every form, filter, and chart updates automatically",
    ],
    url: "fundtracker.app/platforms",
  },
  {
    id: "transactions",
    title: "Log Income & Expenses Fast",
    shortTitle: "2. Transactions",
    icon: ArrowLeftRight,
    summary:
      "Record any cash-in or cash-out in seconds. Tag the exact platform, date, and note, then filter or search your entire ledger by type, wallet, or date range.",
    highlights: [
      "One-click Income / Expense toggle with Taka (৳) formatting",
      "Instant search by note and filter by platform or date",
      "Edit or remove any entry with automatic balance recalculation",
    ],
    url: "fundtracker.app/transactions",
  },
  {
    id: "analytics",
    title: "Track Live Cash Flow & Balances",
    shortTitle: "3. Dashboard",
    icon: BarChart3,
    summary:
      "Your Dashboard brings everything together in real time: see total cash in, cash out, net available fund, monthly trends, and where your money is distributed.",
    highlights: [
      "Real-time Available Fund calculation with health indicator",
      "Interactive Monthly Income vs. Expense comparison chart",
      "Platform distribution breakdown across all active wallets",
    ],
    url: "fundtracker.app/dashboard",
  },
  {
    id: "reports",
    title: "Filter & Export Clean Reports",
    shortTitle: "4. Reports",
    icon: FileSpreadsheet,
    summary:
      "Review financial performance for any preset or custom date range. Export your filtered transactions to Excel (.xlsx) or CSV whenever you need offline records.",
    highlights: [
      "Preset ranges (This Month, Last 30 Days) or custom start/end dates",
      "Daily cash flow trend & per-platform net balance breakdown",
      "One-click Excel (.xlsx) and CSV export",
    ],
    url: "fundtracker.app/reports",
  },
];

function PlatformsPreview() {
  const samplePlatforms = [
    { name: "bKash", Icon: Smartphone, color: "#E2136E", balance: "৳34,500" },
    { name: "DBBL", Icon: Landmark, color: "#0F766E", balance: "৳28,200" },
    { name: "Cash", Icon: Banknote, color: "#059669", balance: "৳12,400" },
    { name: "Nagad", Icon: Wallet, color: "#EA580C", balance: "৳7,500" },
  ];

  const iconChoices = [
    { id: "card", Icon: CreditCard },
    { id: "phone", Icon: Smartphone },
    { id: "bank", Icon: Landmark },
    { id: "cash", Icon: Banknote },
    { id: "wallet", Icon: Wallet },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      {/* Add Platform Form Mock */}
      <div className="md:col-span-5 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <p className="text-sm font-semibold text-slate-900 mb-1">Add New Platform</p>
        <p className="text-xs text-slate-600 mb-3">
          Syncs across forms, filters &amp; charts.
        </p>
        <div className="space-y-3">
          <div>
            <div className="text-xs font-medium text-slate-700 mb-1">Platform Name</div>
            <div className="px-3 py-2 rounded-lg border border-teal-700 ring-2 ring-teal-700/15 text-xs text-slate-900 bg-white">
              Nagad Personal
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-700 mb-1">Icon &amp; Color</div>
            <div className="flex items-center gap-1.5">
              {iconChoices.map(({ id, Icon }, idx) => (
                <span
                  key={id}
                  className={cn(
                    "w-7 h-7 rounded-md border flex items-center justify-center",
                    idx === 4
                      ? "border-teal-700 bg-teal-50 text-teal-800"
                      : "border-slate-200 bg-white text-slate-600"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              ))}
              <span className="w-5 h-5 rounded-full bg-orange-600 ml-auto ring-2 ring-slate-900 ring-offset-1" />
            </div>
          </div>
          <div className="pt-1 flex justify-end">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold shadow-sm">
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Platform
            </span>
          </div>
        </div>
      </div>

      {/* Existing Platforms List Mock */}
      <div className="md:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">Your Platforms</p>
            <p className="text-[11px] text-slate-600">4 active platforms</p>
          </div>
          <span className="text-[11px] font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
            Auto-synced
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {samplePlatforms.map((p) => (
            <div key={p.name} className="px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center bg-white text-slate-700"
                  style={{ boxShadow: `inset 0 0 0 2px ${p.color}25` }}
                >
                  <p.Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-900">{p.name}</span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                  </div>
                  <span className="text-[11px] text-slate-600 tabular-nums">{p.balance}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-slate-500">
                <span className="p-1.5 rounded-md bg-slate-50 border border-slate-200/60">
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span className="p-1.5 rounded-md bg-slate-50 border border-slate-200/60">
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TransactionsPreview() {
  const rows = [
    { date: "Dec 12", type: "income", platform: "bKash", note: "Client Milestone #2", amount: "+৳25,000" },
    { date: "Dec 11", type: "expense", platform: "Cash", note: "Team Lunch & Supplies", amount: "-৳2,450" },
    { date: "Dec 10", type: "income", platform: "DBBL", note: "Monthly Retainer", amount: "+৳45,000" },
    { date: "Dec 09", type: "expense", platform: "Nagad", note: "Internet & Utility Bill", amount: "-৳1,800" },
  ];

  return (
    <div className="space-y-3">
      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-2 flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-600">
          <Search className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>Search notes, platforms...</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white">
            All Types
          </span>
          <span className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white">
            All Platforms
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Transaction
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase">
              <th className="px-3.5 py-2.5">Date</th>
              <th className="px-3.5 py-2.5">Type</th>
              <th className="px-3.5 py-2.5">Platform</th>
              <th className="px-3.5 py-2.5 hidden sm:table-cell">Note</th>
              <th className="px-3.5 py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {rows.map((r, i) => (
              <tr key={i} className="hover:bg-slate-50/70">
                <td className="px-3.5 py-2.5 text-slate-700 whitespace-nowrap">{r.date}</td>
                <td className="px-3.5 py-2.5">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border",
                      r.type === "income"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-rose-50 text-rose-800 border-rose-200"
                    )}
                  >
                    {r.type === "income" ? (
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3" aria-hidden="true" />
                    )}
                    {r.type === "income" ? "Income" : "Expense"}
                  </span>
                </td>
                <td className="px-3.5 py-2.5">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
                    {r.platform}
                  </span>
                </td>
                <td className="px-3.5 py-2.5 text-slate-600 hidden sm:table-cell">{r.note}</td>
                <td
                  className={cn(
                    "px-3.5 py-2.5 text-right font-semibold tabular-nums whitespace-nowrap",
                    r.type === "income" ? "text-emerald-700" : "text-rose-700"
                  )}
                >
                  {r.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AnalyticsPreview() {
  const bars = [
    { month: "Jul", inc: 65, exp: 38 },
    { month: "Aug", inc: 78, exp: 44 },
    { month: "Sep", inc: 70, exp: 52 },
    { month: "Oct", inc: 92, exp: 41 },
    { month: "Nov", inc: 84, exp: 49 },
    { month: "Dec", inc: 96, exp: 42 },
  ];

  const shares = [
    { name: "bKash", pct: "42%", color: "bg-pink-600", amount: "৳34,500" },
    { name: "DBBL", pct: "34%", color: "bg-teal-700", amount: "৳28,200" },
    { name: "Cash", pct: "15%", color: "bg-emerald-600", amount: "৳12,400" },
    { name: "Nagad", pct: "9%", color: "bg-orange-600", amount: "৳7,500" },
  ];

  return (
    <div className="space-y-3">
      {/* Mini KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-slate-600 font-medium">Total Cash In</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-slate-900 tabular-nums">৳1,45,000</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-slate-600 font-medium">Total Cash Out</span>
            <TrendingDown className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-slate-900 tabular-nums">৳62,400</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-slate-600 font-medium">Available Fund</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-teal-700 tabular-nums">৳82,600</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-900">Income vs Expense (6M)</p>
            <div className="flex items-center gap-3 text-[11px] text-slate-600">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-teal-700" /> Income
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Expense
              </span>
            </div>
          </div>
          <div className="h-32 flex items-end justify-between gap-2 pt-2">
            {bars.map((b) => (
              <div key={b.month} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full flex items-end justify-center gap-1 h-24">
                  <div
                    className="w-2.5 sm:w-3 bg-teal-700 rounded-t-sm"
                    style={{ height: `${b.inc}%` }}
                  />
                  <div
                    className="w-2.5 sm:w-3 bg-rose-500 rounded-t-sm"
                    style={{ height: `${b.exp}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-600">{b.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-5 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-900 mb-3">Platform Distribution</p>
          <div className="space-y-2.5">
            {shares.map((s) => (
              <div key={s.name}>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-medium text-slate-800">{s.name}</span>
                  <span className="text-slate-600 tabular-nums">
                    {s.amount} ({s.pct})
                  </span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={cn("h-full rounded-full", s.color)} style={{ width: s.pct }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportsPreview() {
  const breakdown = [
    { platform: "bKash", income: "৳58,000", expense: "৳23,500", net: "৳34,500" },
    { platform: "DBBL", income: "৳45,000", expense: "৳16,800", net: "৳28,200" },
    { platform: "Cash", income: "৳24,000", expense: "৳11,600", net: "৳12,400" },
    { platform: "Nagad", income: "৳18,000", expense: "৳10,500", net: "৳7,500" },
  ];

  return (
    <div className="space-y-3">
      {/* Date range + export */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {["This Month", "Last 30 Days", "Custom"].map((label, idx) => (
            <span
              key={label}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1",
                idx === 0
                  ? "bg-teal-50 text-teal-800 border border-teal-200"
                  : "bg-slate-50 text-slate-700 border border-slate-200"
              )}
            >
              {idx === 2 && <Calendar className="w-3 h-3" aria-hidden="true" />}
              {label}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white">
            <Download className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
            CSV
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold">
            <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
            Export Excel
          </span>
        </div>
      </div>

      {/* Platform Breakdown Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <div className="px-4 py-2.5 border-b border-slate-100">
          <p className="text-xs font-semibold text-slate-900">Platform Breakdown Summary</p>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase">
              <th className="px-3.5 py-2">Platform</th>
              <th className="px-3.5 py-2 text-right">Cash In</th>
              <th className="px-3.5 py-2 text-right">Cash Out</th>
              <th className="px-3.5 py-2 text-right">Net Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
            {breakdown.map((b) => (
              <tr key={b.platform}>
                <td className="px-3.5 py-2.5 font-medium text-slate-800">{b.platform}</td>
                <td className="px-3.5 py-2.5 text-right text-emerald-700">{b.income}</td>
                <td className="px-3.5 py-2.5 text-right text-rose-700">{b.expense}</td>
                <td className="px-3.5 py-2.5 text-right font-semibold text-slate-900">{b.net}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ProductWalkthrough() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STEPS[activeIndex];

  return (
    <div className="space-y-6">
      {/* Step Selector Tabs */}
      <div
        role="tablist"
        aria-label="FundTracker workflow screens"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === activeIndex;
          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${step.id}`}
              id={`tab-${step.id}`}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "text-left p-4 min-h-[44px] rounded-2xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2",
                isActive
                  ? "bg-white border-teal-700 shadow-card"
                  : "bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300"
              )}
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                <span
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                    isActive
                      ? "bg-teal-700 text-white"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <span
                  className={cn(
                    "text-sm font-semibold",
                    isActive ? "text-slate-900" : "text-slate-700"
                  )}
                >
                  {step.shortTitle}
                </span>
              </div>
              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {step.title}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Walkthrough Stage */}
      <div
        role="tabpanel"
        id={`panel-${current.id}`}
        aria-labelledby={`tab-${current.id}`}
        className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Explanation */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-100">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-4">
                <current.icon className="w-3.5 h-3.5" aria-hidden="true" />
                {current.shortTitle}
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">
                {current.title}
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                {current.summary}
              </p>

              <ul className="space-y-3">
                {current.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>Interactive Screen Preview</span>
              <span className="font-medium tabular-nums">
                Step {activeIndex + 1} of {STEPS.length}
              </span>
            </div>
          </div>

          {/* Right: Workspace-Framed Screen Preview */}
          <div className="lg:col-span-7 bg-slate-100/80 p-4 sm:p-6 flex flex-col justify-center">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 shadow-sm overflow-hidden">
              {/* Address Bar */}
              <div className="bg-white px-4 py-2.5 border-b border-slate-200 flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 truncate">
                  <Lock className="w-3 h-3 text-teal-700 shrink-0" aria-hidden="true" />
                  <span className="truncate">{current.url}</span>
                </div>
                <span className="text-[11px] font-medium text-slate-500 shrink-0">
                  Interactive view
                </span>
              </div>

              {/* Screen Body */}
              <div className="p-4 sm:p-5">
                {current.id === "platforms" && <PlatformsPreview />}
                {current.id === "transactions" && <TransactionsPreview />}
                {current.id === "analytics" && <AnalyticsPreview />}
                {current.id === "reports" && <ReportsPreview />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
