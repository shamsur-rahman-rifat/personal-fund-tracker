import Link from "next/link";
import { TrendingUp } from "lucide-react";

export const metadata = { title: "Authentication" };

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 bg-white border-b border-slate-100">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center shadow-sm shadow-teal-500/30">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <span className="text-slate-900 font-bold text-xl">FundTracker</span>
        </Link>
      </div>

      {/* Centered content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        {children}
      </div>

      {/* Footer */}
      <div className="py-4 text-center">
        <p className="text-slate-400 text-xs">
          © {new Date().getFullYear()} FundTracker. Your data is safe with us.
        </p>
      </div>
    </div>
  );
}
