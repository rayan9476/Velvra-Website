import * as React from "react";
import { cn } from "@/lib/v2/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-12 w-full rounded-[2px] border border-[#D9D2C7] bg-white px-4 py-2 text-[0.875rem] text-[#141414] placeholder:text-[#7A7368] hover:border-[#BDB5A8] focus:outline-none focus:border-[#141414] focus:ring-0 focus:shadow-[0_0_0_3px_rgba(20,20,20,0.10)] focus-visible:outline-none focus-visible:border-[#141414] focus-visible:shadow-[0_0_0_3px_rgba(20,20,20,0.10)] aria-[invalid=true]:border-[#B3261E] aria-[invalid=true]:focus:shadow-[0_0_0_3px_rgba(179,38,30,0.12)] disabled:cursor-not-allowed disabled:opacity-60 transition-[border-color,box-shadow] duration-150",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
