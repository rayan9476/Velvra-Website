"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/v2/ui/dialog";
import { Button } from "@/components/v2/ui/button";
import { AlertCircle } from "lucide-react";

export interface PaymentFailedDialogProps {
  isOpen: boolean;
  title?: string;
  message: string;
  detail?: string;
  onTryAgain: () => void;
}

export default function PaymentFailedDialog({
  isOpen,
  message,
  detail,
  onTryAgain,
}: PaymentFailedDialogProps) {
  const router = useRouter();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onTryAgain()}>
      <DialogContent
        hideClose
        className="v2-dialog-wide sm:w-[min(calc(100%-2rem),30rem)] text-left"
        innerClassName="p-6 sm:p-9"
      >
        {/* Top: 3rem (48px) Ring with alert icon + uppercase label */}
        <div
          className="v2-dialog-stagger-item flex items-center gap-3.5 mb-3"
          style={{ "--stagger": 0 } as React.CSSProperties}
        >
          <div className="w-12 h-12 rounded-full border border-[#B3261E]/30 bg-[#B3261E]/10 flex items-center justify-center text-[#B3261E] shrink-0">
            <AlertCircle className="w-5 h-5 text-[#B3261E]" aria-hidden="true" />
          </div>
          <span className="text-[0.75rem] uppercase tracking-[0.125rem] font-semibold text-[#55504A]">
            Payment failed
          </span>
        </div>

        {/* Title in heading serif + subtitle */}
        <DialogHeader
          className="v2-dialog-stagger-item text-left items-start pb-0"
          style={{ "--stagger": 1 } as React.CSSProperties}
        >
          <DialogTitle className="font-serif-heading text-[1.875rem] sm:text-[2.25rem] text-[#141414] font-normal leading-[1.15]">
            That did not go through
          </DialogTitle>
          <DialogDescription className="text-[0.875rem] text-[#55504A] pt-1.5">
            An issue prevented your transaction from completing.
          </DialogDescription>
        </DialogHeader>

        {/* Thin 1px gold rule (2.5rem = 40px wide) */}
        <div
          className="v2-dialog-stagger-item w-10 h-px bg-[#C9A84C] my-4"
          style={{ "--stagger": 2 } as React.CSSProperties}
          aria-hidden="true"
        />

        {/* Soft inline alert with reason */}
        <div
          className="v2-dialog-stagger-item"
          style={{ "--stagger": 3 } as React.CSSProperties}
        >
          <div
            role="alert"
            className="my-1 p-3.5 sm:p-4 bg-[#FDF3F2] border border-[#B3261E]/20 rounded-[2px] flex items-start gap-3 text-left"
          >
            <AlertCircle className="w-4 h-4 text-[#B3261E] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-[0.875rem]">
              <p className="font-medium text-[#B3261E]">{message}</p>
              {detail && (
                <p className="text-[0.8125rem] text-[#55504A] leading-relaxed">
                  {detail}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Cart note */}
        <div
          className="v2-dialog-stagger-item pt-3"
          style={{ "--stagger": 4 } as React.CSSProperties}
        >
          <p className="text-[0.8125rem] text-[#55504A] leading-relaxed">
            Your bag has been kept. No funds were debited from your account.
          </p>
        </div>

        {/* Actions: Primary "Try again" and text button "Back to bag" */}
        <div
          className="v2-dialog-stagger-item pt-5 flex flex-col gap-2.5 w-full"
          style={{ "--stagger": 5 } as React.CSSProperties}
        >
          <Button
            type="button"
            variant="luxury"
            onClick={onTryAgain}
            className="w-full h-12 uppercase tracking-[0.125rem] text-[0.8125rem] font-semibold"
            autoFocus
          >
            Try again
          </Button>
          <button
            type="button"
            onClick={() => router.push("/v2/cart")}
            className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] hover:text-[#141414] underline decoration-1 underline-offset-4 font-medium py-2 transition-colors text-center cursor-pointer"
          >
            Back to bag
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
