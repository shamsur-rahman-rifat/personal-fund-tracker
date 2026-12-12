import { cn } from "@/lib/utils";

const variants = {
  primary:   "bg-teal-700 hover:bg-teal-800 text-white shadow-sm",
  secondary: "bg-slate-100 hover:bg-slate-200 text-slate-800",
  danger:    "bg-rose-600 hover:bg-rose-700 text-white shadow-sm",
  ghost:     "text-slate-700 hover:bg-slate-100",
  outline:   "border border-slate-300 text-slate-700 bg-white hover:bg-slate-50",
};

const sizes = {
  sm: "px-3 py-2 text-xs gap-1.5 min-h-[36px]",
  md: "px-4 py-2.5 text-sm gap-2 min-h-[42px]",
  lg: "px-5 py-3 text-base gap-2.5 min-h-[48px]",
};

export default function Button({
  children, variant = "primary", size = "md",
  isLoading = false, disabled = false, className, ...props
}) {
  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center font-semibold rounded-xl transition-colors duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
        variants[variant], sizes[size], className
      )}
      {...props}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading...
        </>
      ) : children}
    </button>
  );
}
