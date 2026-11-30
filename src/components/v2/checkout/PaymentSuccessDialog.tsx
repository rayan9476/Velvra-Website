"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/v2/ui/dialog";
import { Button } from "@/components/v2/ui/button";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/v2/utils";
import type { CartItem, PaymentMethodType } from "@/types/v2";

export interface PaymentSuccessDialogProps {
  isOpen: boolean;
  orderNumber: string;
  paymentMethod: PaymentMethodType;
  total?: number;
  deliveryMethod?: string;
  items?: CartItem[];
  onContinue: () => void;
  onContinueShopping?: () => void;
}

function formatPaymentLabel(method?: PaymentMethodType): string {
  switch (method) {
    case "cashondelivery":
      return "Cash on Delivery";
    case "card":
      return "Credit / Debit Card";
    case "jazzcash":
      return "JazzCash Mobile Wallet";
    default:
      return "Cash on Delivery";
  }
}

function formatDeliveryLabel(method?: string): string {
  switch (method) {
    case "express":
      return "Express Delivery";
    case "pickup":
      return "Atelier Boutique Pickup";
    case "standard":
    default:
      return "Standard Delivery";
  }
}

function addBusinessDays(date: Date, days: number): Date {
  const result = new Date(date);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) {
      added++;
    }
  }
  return result;
}

function getEstimatedDeliveryDate(method?: string): string {
  if (method === "pickup") {
    return "Ready in 24 hours (est.)";
  }

  const now = new Date();
  const formatMonth = (d: Date) => d.toLocaleString("en-US", { month: "short" });

  if (method === "express") {
    const d1 = addBusinessDays(now, 1);
    const d2 = addBusinessDays(now, 2);
    const m1 = formatMonth(d1);
    const m2 = formatMonth(d2);
    if (m1 === m2) {
      return `${m1} ${d1.getDate()} to ${d2.getDate()} (est.)`;
    }
    return `${m1} ${d1.getDate()} to ${m2} ${d2.getDate()} (est.)`;
  }

  // Standard: 3 to 5 business days
  const d1 = addBusinessDays(now, 3);
  const d2 = addBusinessDays(now, 5);
  const m1 = formatMonth(d1);
  const m2 = formatMonth(d2);
  if (m1 === m2) {
    return `${m1} ${d1.getDate()} to ${d2.getDate()} (est.)`;
  }
  return `${m1} ${d1.getDate()} to ${m2} ${d2.getDate()} (est.)`;
}

export default function PaymentSuccessDialog({
  isOpen,
  orderNumber,
  paymentMethod,
  total,
  deliveryMethod,
  items = [],
  onContinue,
  onContinueShopping,
}: PaymentSuccessDialogProps) {
  const isCod = paymentMethod === "cashondelivery";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy order number");
    }
  };

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onContinue()}>
      <DialogContent
        hideClose
        className="v2-dialog-wide sm:w-[min(calc(100%-2rem),32rem)] text-left"
        innerClassName="p-6 sm:p-9"
      >
        {/* Top: 3rem (48px) Ring with green check + uppercase label */}
        <div
          className="v2-dialog-stagger-item flex items-center gap-3.5 mb-3"
          style={{ "--stagger": 0 } as React.CSSProperties}
        >
          <div className="w-12 h-12 rounded-full border border-[#1F6B3A]/30 bg-[#1F6B3A]/10 text-[#1F6B3A] v2-check-ring flex items-center justify-center shrink-0">
            <svg
              className="w-5 h-5 text-[#1F6B3A] v2-check-svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#1F6B3A"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <span className="text-[0.75rem] uppercase tracking-[0.125rem] font-semibold text-[#55504A]">
            Order confirmed
          </span>
        </div>

        {/* Title in heading serif + subtitle */}
        <DialogHeader
          className="v2-dialog-stagger-item text-left items-start pb-0"
          style={{ "--stagger": 1 } as React.CSSProperties}
        >
          <DialogTitle className="font-serif-heading text-[1.875rem] sm:text-[2.25rem] text-[#141414] font-normal leading-[1.15]">
            {isCod
              ? "Thank you, your order is placed"
              : "Thank you, payment received"}
          </DialogTitle>
          <DialogDescription className="text-[0.875rem] text-[#55504A] pt-1.5">
            {isCod
              ? "Pay in cash when it arrives."
              : "Your payment has been successfully authorized and confirmed."}
          </DialogDescription>
        </DialogHeader>

        {/* Thin 1px gold rule (2.5rem = 40px wide) */}
        <div
          className="v2-dialog-stagger-item w-10 h-px bg-[#C9A84C] my-4"
          style={{ "--stagger": 2 } as React.CSSProperties}
          aria-hidden="true"
        />

        {/* Items strip: up to 3 product thumbnails (64px, 4:5, soft --image-bg, 4px radius) + chip */}
        {items.length > 0 && (
          <div
            className="v2-dialog-stagger-item py-3.5 border-y border-[#E2DBD0] my-2 space-y-2.5"
            style={{ "--stagger": 3 } as React.CSSProperties}
          >
            <div className="flex items-center justify-between text-[0.8125rem]">
              <span className="text-[#55504A]">Items ordered</span>
              <span className="font-medium text-[#141414]">
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
              </span>
            </div>
            <div className="flex items-center gap-2.5 overflow-x-auto py-1">
              {items.slice(0, 3).map((item) => (
                <div
                  key={item.key}
                  className="relative w-16 h-20 rounded-[4px] bg-[var(--image-bg,#EBE5DC)] border border-[#E2DBD0] overflow-hidden shrink-0"
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover mix-blend-multiply"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[0.625rem] text-[#55504A]">
                      VELVRA
                    </div>
                  )}
                  {item.quantity > 1 && (
                    <span className="absolute bottom-1 right-1 bg-[#141414] text-white text-[0.625rem] font-semibold px-1.5 py-0.5 rounded-full">
                      x{item.quantity}
                    </span>
                  )}
                </div>
              ))}
              {items.length > 3 && (
                <div className="h-20 w-16 rounded-[4px] border border-dashed border-[#D9D2C7] bg-[#EBE5DC]/40 flex flex-col items-center justify-center text-[0.75rem] font-semibold text-[#55504A] shrink-0">
                  <span>+{items.length - 3}</span>
                  <span className="text-[0.625rem] font-normal uppercase tracking-wider">more</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Receipt block: definition list with dotted leaders */}
        <dl
          className="v2-dialog-stagger-item my-3 space-y-2 text-[0.875rem]"
          style={{ "--stagger": 4 } as React.CSSProperties}
        >
          {/* Order number */}
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-[#55504A] shrink-0">Order number</dt>
            <span
              className="flex-1 border-b border-dotted border-[#D9D2C7] min-w-[1rem] self-center"
              aria-hidden="true"
            />
            <dd className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono tabular-nums text-[#141414] font-semibold tracking-wider">
                {orderNumber}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy order number"
                className="p-1 text-[#55504A] hover:text-[#141414] transition-colors rounded-[2px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#141414]"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[#1F6B3A]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </dd>
          </div>

          {/* Total */}
          {typeof total === "number" && total > 0 && (
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-[#55504A] shrink-0">Total</dt>
              <span
                className="flex-1 border-b border-dotted border-[#D9D2C7] min-w-[1rem] self-center"
                aria-hidden="true"
              />
              <dd className="font-semibold text-[#141414] tabular-nums shrink-0">
                {formatPrice(total)}
              </dd>
            </div>
          )}

          {/* Payment method */}
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-[#55504A] shrink-0">Payment method</dt>
            <span
              className="flex-1 border-b border-dotted border-[#D9D2C7] min-w-[1rem] self-center"
              aria-hidden="true"
            />
            <dd className="text-[#141414] font-medium shrink-0">
              {formatPaymentLabel(paymentMethod)}
            </dd>
          </div>

          {/* Delivery method */}
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-[#55504A] shrink-0">Delivery method</dt>
            <span
              className="flex-1 border-b border-dotted border-[#D9D2C7] min-w-[1rem] self-center"
              aria-hidden="true"
            />
            <dd className="text-[#141414] font-medium shrink-0">
              {formatDeliveryLabel(deliveryMethod)}
            </dd>
          </div>

          {/* Estimated delivery */}
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-[#55504A] shrink-0">Estimated delivery</dt>
            <span
              className="flex-1 border-b border-dotted border-[#D9D2C7] min-w-[1rem] self-center"
              aria-hidden="true"
            />
            <dd className="text-[#141414] font-medium shrink-0">
              {getEstimatedDeliveryDate(deliveryMethod)}
            </dd>
          </div>
        </dl>

        {/* Actions */}
        <div
          className="v2-dialog-stagger-item pt-4 flex flex-col gap-2.5 w-full"
          style={{ "--stagger": 5 } as React.CSSProperties}
        >
          <Button
            type="button"
            variant="luxury"
            onClick={onContinue}
            className="w-full h-12 uppercase tracking-[0.125rem] text-[0.8125rem] font-semibold"
            autoFocus
          >
            View order
          </Button>
          <button
            type="button"
            onClick={onContinueShopping || onContinue}
            className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] hover:text-[#141414] underline decoration-1 underline-offset-4 font-medium py-2 transition-colors text-center cursor-pointer"
          >
            Continue shopping
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
