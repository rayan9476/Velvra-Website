"use client";

import React, { useEffect } from "react";
import { Toaster as Sonner, toast as sonnerToast } from "sonner";
import { CheckCircle2, AlertCircle, AlertTriangle, Info } from "lucide-react";

type ToasterProps = React.ComponentProps<typeof Sonner>;

let hasPatchedDurations = false;

function patchToastDurations() {
  if (typeof window === "undefined" || hasPatchedDurations) return;
  const originalError = sonnerToast.error;
  sonnerToast.error = (message, data) => {
    return originalError(message, { duration: 6000, ...data });
  };
  const originalWarning = sonnerToast.warning;
  sonnerToast.warning = (message, data) => {
    return originalWarning(message, { duration: 6000, ...data });
  };
  hasPatchedDurations = true;
}

const Toaster = ({ ...props }: ToasterProps) => {
  useEffect(() => {
    patchToastDurations();
  }, []);

  return (
    <Sonner
      className="toaster group"
      position="top-right"
      duration={4000}
      visibleToasts={3}
      closeButton
      icons={{
        success: <CheckCircle2 className="w-[18px] h-[18px] text-[#1F6B3A] shrink-0" aria-hidden="true" />,
        error: <AlertCircle className="w-[18px] h-[18px] text-[#B3261E] shrink-0" aria-hidden="true" />,
        warning: <AlertTriangle className="w-[18px] h-[18px] text-[#8A5A00] shrink-0" aria-hidden="true" />,
        info: <Info className="w-[18px] h-[18px] text-[#141414] shrink-0" aria-hidden="true" />,
      }}
      toastOptions={{
        duration: 4000,
        classNames: {
          toast:
            "group toast font-[var(--font-tenor)]",
          title: "text-[14px] font-semibold text-[#141414]",
          description: "text-[13px] text-[#55504A]",
          actionButton:
            "bg-[#141414] text-white rounded-[2px] text-[0.8125rem] font-medium uppercase tracking-[0.09375rem]",
          cancelButton:
            "bg-[#EBE5DC] text-[#141414] rounded-[2px] text-[0.8125rem] font-medium uppercase tracking-[0.09375rem]",
          closeButton:
            "bg-white border border-[#E8E3DB] text-[#55504A] hover:text-[#141414] hover:bg-[#F5F0E8]",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
