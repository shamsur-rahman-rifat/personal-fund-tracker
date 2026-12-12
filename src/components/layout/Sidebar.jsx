"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  BarChart3,
  Settings,
  TrendingUp,
  Wallet,
  X,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard",    href: "/dashboard",    icon: LayoutDashboard },
  { label: "Transactions", href: "/transactions", icon: ArrowLeftRight },
  { label: "Platforms",    href: "/platforms",    icon: Wallet },
  { label: "Reports",      href: "/reports",      icon: BarChart3 },
  { label: "Settings",     href: "/settings",     icon: Settings },
];

export default function Sidebar({ isOpen, onClose, isMobile = false }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!isMobile || !isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobile, isOpen, onClose]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      {/* Logo */}
      <div className="px-4 h-16 flex items-center justify-between border-b border-slate-200/80">
        <Link
          href="/"
          onClick={isMobile ? onClose : undefined}
          className="flex items-center gap-2.5 min-h-[44px]"
        >
          <div className="w-8 h-8 bg-teal-700 rounded-lg flex items-center justify-center shadow-sm">
            <TrendingUp className="w-4 h-4 text-white" aria-hidden="true" />
          </div>
          <span className="font-display font-bold text-lg text-slate-900 tracking-tight">
            FundTracker
          </span>
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="w-11 h-11 -mr-2 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Workspace navigation" className="flex-1 px-3 py-5 space-y-1">
        <p className="px-3 mb-2 text-xs font-semibold text-slate-600 uppercase tracking-wider">
          Workspace
        </p>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={isMobile ? onClose : undefined}
              className={cn("nav-link", isActive && "nav-link-active")}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-700" aria-hidden="true" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Workspace Status */}
      <div className="p-3 mx-3 mb-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
          <Lock className="w-4 h-4 text-teal-700" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900 truncate">Private Ledger</p>
          <p className="text-[11px] text-slate-600 truncate">Currency: BDT (৳)</p>
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {isOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-900/40 transition-opacity"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
        <aside
          aria-label="Mobile navigation"
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 shadow-xl transform transition-transform duration-200 ease-out",
            isOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {sidebarContent}
        </aside>
      </>
    );
  }

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-white border-r border-slate-200 h-screen sticky top-0">
      {sidebarContent}
    </aside>
  );
}
