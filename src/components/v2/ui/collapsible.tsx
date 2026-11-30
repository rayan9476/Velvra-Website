"use client";

import * as React from "react";
import { cn } from "@/lib/v2/utils";

export interface CollapsibleProps extends React.HTMLAttributes<HTMLDivElement> {
  open: boolean;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export const Collapsible = React.forwardRef<HTMLDivElement, CollapsibleProps>(
  ({ open, id, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        id={id}
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "v2-collapsible",
          open && "is-open",
          className
        )}
        {...props}
      >
        <div className="v2-collapsible-inner min-h-0 overflow-hidden">
          {children}
        </div>
      </div>
    );
  }
);

Collapsible.displayName = "Collapsible";

export default Collapsible;
