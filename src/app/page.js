import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import {
  TrendingUp,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  CheckCircle2,
  Wallet,
  FileSpreadsheet,
  Lock,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import ProductWalkthrough from "@/components/landing/ProductWalkthrough";

export default async function HomePage() {
  const { userId } = await auth();
  const isSignedIn = Boolean(userId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <nav
          aria-label="Primary navigation"
          className="px-3 sm:px-6 h-16 flex items-center justify-between gap-2 max-w-7xl mx-auto"
        >
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 min-h-[44px] min-w-0 shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-teal-700 rounded-xl flex items-center justify-center shadow-sm shrink-0">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-white" aria-hidden="true" />
            </div>
            <span className="text-slate-900 font-display font-bold text-base sm:text-xl tracking-tight truncate">
              FundTracker
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors py-2">
              How It Works
            </a>
            <a href="#features" className="hover:text-slate-900 transition-colors py-2">
              Capabilities
            </a>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {isSignedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 sm:gap-2 bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 min-h-[40px] rounded-xl transition-colors shadow-sm whitespace-nowrap"
              >
                <span className="hidden xs:inline">Open Dashboard</span>
                <span className="xs:hidden">Dashboard</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="text-slate-700 hover:text-slate-900 text-xs sm:text-sm font-medium px-2.5 sm:px-3 min-h-[40px] inline-flex items-center rounded-xl hover:bg-slate-100 transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 min-h-[40px] inline-flex items-center rounded-xl transition-colors shadow-sm whitespace-nowrap"
                >
                  <span className="hidden xs:inline">Create Free Account</span>
                  <span className="xs:hidden">Sign Up</span>
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main>
        {/* Hero Section: Asymmetric Split Ledger */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-7">
                <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-display font-bold text-slate-900 mb-5 leading-[1.08] tracking-tight">
                  Track every taka across{" "}
                  <span className="text-teal-700">every wallet.</span>
                </h1>

                <p className="text-slate-600 text-base sm:text-lg max-w-xl mb-8 leading-relaxed">
                  Unify your Cash, bKash, DBBL, AIBL, Nagad, and custom accounts in one
                  focused ledger. Log transactions in seconds, monitor live balances, and
                  export clean Excel or CSV reports.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 mb-8">
                  <Link
                    href={isSignedIn ? "/dashboard" : "/sign-up"}
                    className="inline-flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white font-semibold px-6 min-h-[48px] rounded-xl transition-colors shadow-sm text-base"
                  >
                    {isSignedIn ? "Open Dashboard" : "Start Tracking Free"}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center justify-center border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 font-semibold px-6 min-h-[48px] rounded-xl transition-colors text-base"
                  >
                    See How It Works
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-slate-600 text-sm">
                  {[
                    "Custom banks & MFS wallets",
                    "Excel & CSV export",
                    "Private per-user ledger",
                  ].map((item) => (
                    <span key={item} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right Focal Product Snapshot */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 shadow-card-hover">
                  {/* Primary Balance Header */}
                  <div className="bg-white rounded-xl border border-slate-200 p-5 mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Available Fund
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                        Healthy
                      </span>
                    </div>
                    <p className="text-3xl font-display font-bold text-slate-900 tabular-nums mb-4">
                      ৳82,600
                    </p>

                    {/* Cash In vs Cash Out Ratio */}
                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <span className="text-slate-600 block mb-0.5">Total Cash In</span>
                        <span className="font-semibold text-emerald-700 tabular-nums text-sm">
                          +৳1,45,000
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-600 block mb-0.5">Total Cash Out</span>
                        <span className="font-semibold text-rose-700 tabular-nums text-sm">
                          -৳62,400
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Recent Entries Snapshot */}
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900">
                        Recent Entries
                      </span>
                      <span className="text-xs font-medium text-teal-700">
                        48 total
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100 text-xs">
                      {[
                        {
                          date: "Dec 12",
                          type: "income",
                          platform: "bKash",
                          note: "Project Delivery",
                          amount: "+৳25,000",
                        },
                        {
                          date: "Dec 11",
                          type: "expense",
                          platform: "Cash",
                          note: "Office Supplies",
                          amount: "-৳2,450",
                        },
                        {
                          date: "Dec 10",
                          type: "income",
                          platform: "DBBL",
                          note: "Salary Deposit",
                          amount: "+৳65,000",
                        },
                      ].map((tx, idx) => (
                        <div
                          key={idx}
                          className="px-4 py-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={
                                tx.type === "income"
                                  ? "badge-income gap-1 shrink-0"
                                  : "badge-expense gap-1 shrink-0"
                              }
                            >
                              {tx.type === "income" ? (
                                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                              ) : (
                                <ArrowDownRight className="w-3 h-3" aria-hidden="true" />
                              )}
                              {tx.platform}
                            </span>
                            <span className="text-slate-600 truncate">
                              {tx.note}
                            </span>
                          </div>
                          <span
                            className={`font-semibold tabular-nums shrink-0 ${
                              tx.type === "income"
                                ? "text-emerald-700"
                                : "text-rose-700"
                            }`}
                          >
                            {tx.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive How-It-Works Walkthrough */}
        <section id="how-it-works" className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 mb-3">
              How FundTracker works, step by step
            </h2>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              Explore the four core screens below to see how you can organize your
              wallets, record daily cash flow, and export reports in minutes.
            </p>
          </div>

          <ProductWalkthrough />
        </section>

        {/* Capabilities Section: Editorial 2-Column Split */}
        <section id="features" className="py-16 lg:py-24 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Flagship Feature */}
              <div className="lg:col-span-5">
                <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 mb-4">
                  Built for daily clarity, not spreadsheet clutter
                </h2>
                <p className="text-slate-600 text-base leading-relaxed mb-8">
                  Every workflow is tuned so you spend less time entering numbers and
                  more time knowing exactly where your funds stand.
                </p>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                  <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center mb-4">
                    <Wallet className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    Dynamic Platform Management
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-5">
                    Keep your default Bangladeshi channels or tailor the list to match your
                    exact accounts. Rename a platform, change its icon or chart color, or
                    remove unused ones; all existing transactions and charts stay in sync.
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-700">
                    <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200">
                      Custom Icons &amp; Colors
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200">
                      Auto-Synced Filters
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200">
                      Safe Renaming
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Structured Capability List */}
              <div className="lg:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
                {[
                  {
                    icon: FileSpreadsheet,
                    title: "One-Click Excel & CSV Export",
                    desc: "Filter by any preset or custom date range and download formatted .xlsx or .csv files for monthly reviews, audits, or sharing.",
                  },
                  {
                    icon: Lock,
                    title: "Strict Per-User Data Isolation",
                    desc: "Protected by Clerk authentication with per-user database isolation. Your financial records belong strictly to your account.",
                  },
                  {
                    icon: Smartphone,
                    title: "Fast Entry on Phone & Desktop",
                    desc: "Log an expense right after paying at a shop on your phone, or review full-screen cash flow charts on your laptop.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Accurate Running Balances",
                    desc: "Every addition, edit, or deletion immediately updates your available fund and per-platform breakdown.",
                  },
                ].map((item) => (
                  <div key={item.title} className="py-6 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 flex items-center justify-center shrink-0 mt-0.5">
                      <item.icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 mb-1">
                        {item.title}
                      </h3>
                      <p className="text-slate-600 text-sm leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-slate-900 rounded-3xl px-6 py-12 sm:px-12 sm:py-16 text-center text-white shadow-xl">
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
              Ready to take control of your funds?
            </h2>
            <p className="text-slate-300 text-base sm:text-lg max-w-xl mx-auto mb-8">
              Create your free FundTracker account in seconds and start organizing
              every wallet in one place.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {isSignedIn ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-500 text-white font-semibold px-8 min-h-[48px] rounded-xl transition-colors shadow-lg"
                >
                  Open Dashboard
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/sign-up"
                    className="inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-500 text-white font-semibold px-8 min-h-[48px] rounded-xl transition-colors shadow-lg"
                  >
                    Create Free Account
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/sign-in"
                    className="inline-flex items-center justify-center gap-2 border border-slate-600 hover:border-slate-400 text-slate-200 hover:text-white font-semibold px-8 min-h-[48px] rounded-xl transition-colors"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-teal-700 rounded-md flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 text-white" aria-hidden="true" />
            </div>
            <span className="font-semibold text-slate-900">FundTracker</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Capabilities
            </a>
            <Link
              href={isSignedIn ? "/dashboard" : "/sign-in"}
              className="hover:text-slate-900 transition-colors"
            >
              {isSignedIn ? "Dashboard" : "Sign In"}
            </Link>
          </div>
          <p>© {new Date().getFullYear()} FundTracker. Built for personal finance in Bangladesh.</p>
        </div>
      </footer>
    </div>
  );
}
