import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-cyan-300/25 bg-cyan-300/12 text-cyan-100 shadow-cyan-glow",
        secondary: "border-teal-300/20 bg-teal-300/10 text-teal-100",
        destructive: "border-red-300/35 bg-red-500/16 text-red-100 shadow-red-glow",
        warning: "border-amber-300/35 bg-amber-300/14 text-amber-100",
        outline: "border-white/15 bg-white/5 text-slate-200"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
