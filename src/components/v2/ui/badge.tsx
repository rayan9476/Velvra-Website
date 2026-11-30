import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/v2/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-[2px] border px-2.5 py-0.5 text-[0.8125rem] font-semibold tracking-[0.09375rem] uppercase transition-colors focus:outline-none focus:ring-1 focus:ring-[#0A0A0A]",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#0A0A0A] text-white",
        secondary:
          "border-transparent bg-[#EBE5DC] text-[#0A0A0A]",
        outline:
          "border-[#E2DBD0] text-[#0A0A0A]",
        gold:
          "border-[#C9A84C] bg-[#C9A84C]/10 text-[#8A6D1F]",
        success:
          "border-emerald-200 bg-emerald-50 text-emerald-800",
        destructive:
          "border-red-200 bg-red-50 text-red-800",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
