"use client";

import { UserButton } from "@clerk/nextjs";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";

const PAGE_TITLES = {
  "/dashboard":    "Dashboard",
  "/transactions": "Transactions",
  "/platforms":    "Platforms",
  "/reports":      "Reports",
  "/settings":     "Settings",
};

export default function Navbar({ onMenuClick, isMobileMenuOpen = false }) {
  const pathname = usePathname();
  const pageTitle =
    Object.entries(PAGE_TITLES).find(([key]) => pathname.startsWith(key))?.[1] ||
    "Dashboard";

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Left: mobile menu + page title */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMenuClick}
            aria-expanded={isMobileMenuOpen}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 min-h-[44px] rounded-xl text-slate-700 hover:bg-slate-100 transition-colors text-sm font-medium"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
            <span>Menu</span>
          </button>
          <h1 className="text-lg font-display font-semibold text-slate-900">{pageTitle}</h1>
        </div>

        {/* Right: user button */}
        <UserButton
          afterSignOutUrl="/"
          appearance={{
            elements: { avatarBox: "w-9 h-9 rounded-xl" },
          }}
        />
      </div>
    </header>
  );
}
