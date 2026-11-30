import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/v2/utils";

export interface FieldErrorProps extends React.HTMLAttributes<HTMLDivElement> {
  id?: string;
  message?: React.ReactNode;
}

export const FieldError = React.forwardRef<HTMLDivElement, FieldErrorProps>(
  ({ id, message, className, children, ...props }, ref) => {
    const content = message ?? children;
    if (!content) return null;

    return (
      <div
        ref={ref}
        id={id}
        role="alert"
        aria-live="polite"
        className={cn(
          "flex items-center gap-1.5 mt-1.5 text-[13px] font-medium text-[#B3261E] leading-tight",
          className
        )}
        {...props}
      >
        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{content}</span>
      </div>
    );
  }
);

FieldError.displayName = "FieldError";

export default FieldError;
