"use client";

import { UserButton } from "@clerk/nextjs";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";

const PAGE_TITLES = {
  "/dashboard":    "Dashboard",
  "/transactions": "Transactions",
  "/reports":      "Reports",
  "/settings":     "Settings",
};

export default function Navbar({ onMenuClick }) {
  const pathname = usePathname();
  const pageTitle =
    Object.entries(PAGE_TITLES).find(([key]) => pathname.startsWith(key))?.[1] ||
    "Dashboard";

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Left: mobile menu + page title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-semibold text-slate-900">{pageTitle}</h1>
        </div>

        {/* Right: user button */}
        <UserButton
          afterSignOutUrl="/"
          appearance={{
            elements: { avatarBox: "w-8 h-8 rounded-lg" },
          }}
        />
      </div>
    </header>
  );
}
