// Default platform options seeded for new users
export const DEFAULT_PLATFORMS = [
  { value: "Cash", label: "Cash", icon: "💵", color: "#10b981" },
  { value: "Mobile Banking", label: "Mobile Banking", icon: "📱", color: "#ec4899" },
  { value: "Bank Account", label: "Bank Account", icon: "🏦", color: "#3b82f6" }
];

// Fallback alias for backwards compatibility
export const PLATFORMS = DEFAULT_PLATFORMS;

// Preset icons for platform customization
export const PLATFORM_ICONS = [
  "💵", "📱", "🏦", "📲", "🚀", "💳", "💰", "💎", "🌐", "🛒",
];

// Transaction types
export const TRANSACTION_TYPES = [
  { value: "income", label: "Income", color: "emerald" },
  { value: "expense", label: "Expense", color: "rose" },
];

// Navigation items for sidebar
export const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "LayoutDashboard",
  },
  {
    label: "Transactions",
    href: "/transactions",
    icon: "ArrowLeftRight",
  },
  {
    label: "Reports",
    href: "/reports",
    icon: "BarChart3",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: "Settings",
  },
];

// Date range presets for reports
export const DATE_RANGES = [
  { value: "this_week", label: "This Week" },
  { value: "this_month", label: "This Month" },
  { value: "last_month", label: "Last Month" },
  { value: "this_year", label: "This Year" },
  { value: "custom", label: "Custom Range" },
];

// Chart colors palette (20 unique colors)
export const CHART_COLORS = [
  "#14b8a6", // teal-500
  "#f43f5e", // rose-500
  "#8b5cf6", // violet-500
  "#f59e0b", // amber-500
  "#3b82f6", // blue-500
  "#10b981", // emerald-500
  "#ec4899", // pink-500
  "#06b6d4", // cyan-500
  "#6366f1", // indigo-500
  "#ef4444", // red-500
  "#84cc16", // lime-500
  "#f97316", // orange-500
  "#a855f7", // purple-500
  "#0ea5e9", // sky-500
  "#22c55e", // green-500
  "#eab308", // yellow-500
  "#d946ef", // fuchsia-500
  "#64748b", // slate-500
  "#0d9488", // teal-600
  "#e11d48", // rose-600
];

// Pagination
export const ITEMS_PER_PAGE = 10;
