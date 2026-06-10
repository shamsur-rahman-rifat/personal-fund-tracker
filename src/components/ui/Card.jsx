import { cn } from "@/lib/utils";

export function Card({ children, className, hover = false, ...props }) {
  return (
    <div className={cn("card p-6", hover && "card-hover cursor-pointer", className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return (
    <div className={cn("flex items-center justify-between mb-4", className)}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className }) {
  return (
    <h3 className={cn("text-base font-semibold text-slate-900", className)}>
      {children}
    </h3>
  );
}

export function MetricCard({ title, value, icon: Icon, colorClass = "bg-teal-500", textColorClass, className }) {
  return (
    <div className={cn("card p-5 card-hover", className)}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", colorClass)}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className={cn("text-2xl font-bold tracking-tight text-slate-900", textColorClass)}>
        {value}
      </p>
    </div>
  );
}
