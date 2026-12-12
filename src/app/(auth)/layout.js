import Link from "next/link";
import { TrendingUp } from "lucide-react";

export const metadata = { title: "Authentication" };

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="px-4 sm:px-6 py-3.5 bg-white border-b border-slate-200">
        <Link href="/" className="inline-flex items-center gap-2.5 min-h-[44px]">
          <div className="w-8 h-8 bg-teal-700 rounded-lg flex items-center justify-center shadow-sm">
            <TrendingUp className="w-4 h-4 text-white" aria-hidden="true" />
          </div>
          <span className="text-slate-900 font-display font-bold text-xl tracking-tight">
            FundTracker
          </span>
        </Link>
      </header>

      {/* Centered content */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="py-4 text-center border-t border-slate-200/70 bg-white">
        <p className="text-slate-600 text-xs">
          © {new Date().getFullYear()} FundTracker. Your financial data stays private.
        </p>
      </footer>
    </div>
  );
}
