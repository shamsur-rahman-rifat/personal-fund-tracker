import { cn } from "@/lib/utils";

const variants = {
  primary:   "bg-teal-500 hover:bg-teal-600 text-white shadow-sm shadow-teal-500/20",
  secondary: "bg-slate-100 hover:bg-slate-200 text-slate-700",
  danger:    "bg-rose-500 hover:bg-rose-600 text-white shadow-sm shadow-rose-500/20",
  ghost:     "text-slate-600 hover:bg-slate-100",
  outline:   "border border-slate-200 text-slate-700 hover:bg-slate-50",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-4 py-2 text-sm gap-2",
  lg: "px-5 py-2.5 text-base gap-2.5",
};

export default function Button({
  children, variant = "primary", size = "md",
  isLoading = false, disabled = false, className, ...props
}) {
  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500/40 disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant], sizes[size], className
      )}
      {...props}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading...
        </>
      ) : children}
    </button>
  );
}
