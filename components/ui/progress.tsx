import * as React from "react";
import { cn } from "@/lib/utils";

type ProgressProps = React.HTMLAttributes<HTMLDivElement> & {
  value?: number;
  danger?: boolean;
};

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, danger = false, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative h-3 w-full overflow-hidden rounded-full border border-white/10 bg-slate-950/70",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-700 ease-out",
          danger
            ? "bg-gradient-to-r from-amber-300 via-orange-400 to-red-500 shadow-red-glow"
            : "bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-300 shadow-cyan-glow"
        )}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
      <div className="absolute inset-0 -translate-x-1/3 bg-gradient-to-r from-transparent via-white/18 to-transparent animate-meter" />
    </div>
  )
);
Progress.displayName = "Progress";

export { Progress };
