import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/v2/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-[0.8125rem] font-medium uppercase tracking-[0.09375rem] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A] disabled:pointer-events-none disabled:opacity-50 select-none",
  {
    variants: {
      variant: {
        default:
          "bg-[#0A0A0A] text-white hover:bg-[#222222] border border-[#0A0A0A] active:scale-[0.99]",
        luxury:
          "bg-[#0A0A0A] text-[#F5F0E8] border border-[#0A0A0A] hover:bg-transparent hover:text-[#0A0A0A] transition-all duration-300",
        gold:
          "bg-[#C9A84C] text-[#0A0A0A] hover:bg-[#B5953C] font-semibold border border-[#C9A84C]",
        outline:
          "border border-[#E2DBD0] bg-transparent text-[#0A0A0A] hover:bg-[#EBE5DC] hover:border-[#0A0A0A]",
        ghost:
          "bg-transparent text-[#0A0A0A] hover:bg-[#EBE5DC]",
        secondary:
          "bg-[#EBE5DC] text-[#0A0A0A] hover:bg-[#E2DBD0] border border-transparent",
        link:
          "text-[#0A0A0A] underline-offset-4 hover:underline p-0 h-auto normal-case tracking-normal",
        destructive:
          "bg-red-600 text-white hover:bg-red-700 border border-red-600",
      },
      size: {
        default: "h-11 px-6 py-2 rounded-[2px]",
        sm: "h-9 px-4 text-[0.8125rem] rounded-[2px]",
        lg: "h-14 px-8 text-[0.8125rem] tracking-[0.09375rem] rounded-[2px]",
        icon: "h-10 w-10 rounded-[2px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
