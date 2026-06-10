// Platform options for transactions
// Add new platforms here to make them available throughout the app
export const PLATFORMS = [
  { value: "Cash", label: "Cash", icon: "💵" },
  { value: "bKash", label: "bKash", icon: "📱" },
  { value: "DBBL", label: "DBBL (Dutch-Bangla)", icon: "🏦" },
  { value: "AIBL", label: "AIBL (Al-Arafah Islami)", icon: "🏦" },
  { value: "Nagad", label: "Nagad", icon: "📲" },
  { value: "Rocket", label: "Rocket", icon: "🚀" },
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

// Chart colors palette
export const CHART_COLORS = [
  "#14b8a6", // teal-500
  "#f43f5e", // rose-500
  "#8b5cf6", // violet-500
  "#f59e0b", // amber-500
  "#3b82f6", // blue-500
  "#10b981", // emerald-500
  "#ec4899", // pink-500
  "#06b6d4", // cyan-500
];

// Pagination
export const ITEMS_PER_PAGE = 10;
