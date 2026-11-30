"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/v2/ui/dialog";
import { Button } from "@/components/v2/ui/button";
import { Input } from "@/components/v2/ui/input";
import { Label } from "@/components/v2/ui/label";
import { FieldError } from "@/components/v2/ui/field-error";
import { Smartphone, Info, Loader2, Lock, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { cn, formatPrice } from "@/lib/v2/utils";

const mobileSchema = z
  .string()
  .regex(/^03\d{9}$/, { message: "Enter a valid 11-digit Pakistani mobile number (03XXXXXXXXX)" });

const TEST_OTP = "123456";

export interface JazzCashModalProps {
  isOpen: boolean;
  total?: number;
  onSuccess: () => void;
  onFailure: (message: string) => void;
  onClose: () => void;
}

export default function JazzCashModal({
  isOpen,
  total,
  onSuccess,
  onFailure,
  onClose,
}: JazzCashModalProps) {
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [mobile, setMobile] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shakeOtp, setShakeOtp] = useState(false);
  const [countdown, setCountdown] = useState(30);

  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const resetState = () => {
    setStep("mobile");
    setMobile("");
    setMobileError("");
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpError("");
    setIsLoading(false);
    setShakeOtp(false);
    setCountdown(30);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetState();
      onClose();
    }
  };

  // Masked mobile string (e.g. 03xx xxx xx21)
  const maskedMobile = useMemo(() => {
    const clean = mobile.replace(/\D/g, "");
    if (clean.length === 11) {
      return `${clean.slice(0, 2)}xx xxx xx${clean.slice(-2)}`;
    }
    return mobile || "03xx xxx xx00";
  }, [mobile]);

  // Focus first OTP input when step changes to OTP
  useEffect(() => {
    if (step === "otp") {
      setCountdown(30);
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 50);
    }
  }, [step]);

  // Countdown timer for resending OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === "otp" && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [step, countdown]);

  const handleResendCode = () => {
    setCountdown(30);
    toast.success("Verification code resent");
  };

  const handleMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = mobile.replace(/\s|-/g, "");
    const result = mobileSchema.safeParse(digits);
    if (!result.success) {
      setMobileError(result.error.issues[0]?.message || "Invalid mobile number");
      return;
    }
    setMobileError("");
    setStep("otp");
  };

  const handleOtpDigitChange = (index: number, val: string) => {
    const char = val.replace(/\D/g, "").slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = char;
    setOtpDigits(newDigits);
    if (otpError) setOtpError("");

    if (char && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!otpDigits[index] && index > 0) {
        e.preventDefault();
        const newDigits = [...otpDigits];
        newDigits[index - 1] = "";
        setOtpDigits(newDigits);
        otpInputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      otpInputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const newDigits = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pasted[i] || "";
    }
    setOtpDigits(newDigits);
    if (otpError) setOtpError("");

    const nextIndex = Math.min(pasted.length, 5);
    otpInputsRef.current[nextIndex]?.focus();
  };

  const triggerShake = () => {
    setShakeOtp(true);
    setTimeout(() => setShakeOtp(false), 300);
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = otpDigits.join("").trim();
    if (cleanOtp.length < 6) {
      setOtpError("Please enter the complete 6-digit OTP code");
      triggerShake();
      return;
    }

    const digits = mobile.replace(/\s|-/g, "");

    // Simulated network delay
    setIsLoading(true);

    // Number ending in 0000 always fails
    if (digits.endsWith("0000")) {
      await new Promise((r) => setTimeout(r, 1000));
      setIsLoading(false);
      resetState();
      onFailure("JazzCash payment failed: accounts ending in 0000 are blocked for test transactions.");
      return;
    }

    // Wrong OTP
    if (cleanOtp !== TEST_OTP) {
      await new Promise((r) => setTimeout(r, 600));
      setIsLoading(false);
      setOtpError("Incorrect OTP code. For testing, use 123456.");
      triggerShake();
      return;
    }

    // Valid OTP
    await new Promise((r) => setTimeout(r, 1200));
    setIsLoading(false);
    resetState();
    onSuccess();
  };

  const scrollerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollerRef.current) {
      scrollerRef.current.scrollTop = 0;
    }
  }, [step]);

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        scrollerRef={scrollerRef}
        className="sm:w-[min(calc(100%-2rem),28rem)]"
        innerClassName="p-6 sm:p-8"
      >
        {/* Header container with pr-12 so step text and title never collide with the close button */}
        <div className="sticky top-0 bg-[#F5F0E8] z-10 -mt-6 pt-6 -mx-6 px-6 sm:-mt-8 sm:pt-8 sm:-mx-8 sm:px-8 pr-14 sm:pr-14 space-y-2 mb-3 pb-2">
          <div className="flex items-center justify-between text-[0.75rem] font-medium text-[#55504A]">
            <span>{step === "mobile" ? "Step 1 of 2" : "Step 2 of 2"}</span>
            <span className="text-[0.6875rem] uppercase tracking-wider text-[#8A6D1F]">
              {step === "mobile" ? "Account Details" : "OTP Code"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div
              className={`h-1 rounded-full transition-colors ${
                step === "mobile" || step === "otp" ? "bg-[#141414]" : "bg-[#E2DBD0]"
              }`}
            />
            <div
              className={`h-1 rounded-full transition-colors ${
                step === "otp" ? "bg-[#141414]" : "bg-[#E2DBD0]"
              }`}
            />
          </div>

          <DialogHeader className="text-left items-start pt-1 pb-0">
            <DialogTitle className="font-serif-heading text-2xl sm:text-[1.75rem] text-[#141414] font-normal leading-tight">
              JazzCash payment
            </DialogTitle>
          </DialogHeader>
        </div>

        {/* Always show amount row under the title */}
        <div className="mb-4 p-3.5 bg-white/70 border border-[#E2DBD0] rounded-[2px] flex items-center justify-between">
          <div>
            <span className="text-[0.6875rem] text-[#55504A] uppercase tracking-wider block font-medium">
              You are paying
            </span>
            <span className="text-[1.25rem] sm:text-[1.375rem] font-bold text-[#141414] tabular-nums">
              {typeof total === "number" ? formatPrice(total) : ""}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[0.75rem] text-[#55504A]">
            <Lock className="w-3.5 h-3.5 text-[#8A6D1F]" aria-hidden="true" />
            <span>Secured test payment</span>
          </div>
        </div>

        {step === "mobile" ? (
          <form onSubmit={handleMobileSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="jc-mobile"
                className="text-[0.8125rem] uppercase tracking-wider text-[#141414] font-medium"
              >
                Mobile Number
              </Label>
              <div className="relative">
                <Smartphone
                  className="w-4 h-4 text-[#7A7368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <Input
                  id="jc-mobile"
                  type="tel"
                  placeholder="03XXXXXXXXX"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value);
                    if (mobileError) setMobileError("");
                  }}
                  aria-invalid={Boolean(mobileError)}
                  aria-describedby={mobileError ? "jc-mobile-error" : undefined}
                  className="pl-10"
                  autoComplete="tel"
                  autoFocus
                />
              </div>
              <FieldError id="jc-mobile-error" message={mobileError} />
            </div>

            {/* Test note as one small row with info icon */}
            <div className="flex items-center gap-2 text-[13px] text-[#55504A]">
              <Info className="w-3.5 h-3.5 text-[#8A6D1F] shrink-0" aria-hidden="true" />
              <span>
                Test note: Any valid 03XXXXXXXXX works. Number ending in 0000 simulates declined transaction.
              </span>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="luxury"
                className="w-full h-12 uppercase tracking-[0.125rem] text-[0.8125rem] font-semibold"
              >
                Continue
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            <div className="space-y-2">
              <p className="text-[0.875rem] text-[#55504A]">
                Enter the 6-digit code sent to{" "}
                <strong className="text-[#141414] font-medium">{maskedMobile}</strong>
              </p>

              {/* 6 OTP boxes: 3rem (48px) square, same focus ring system, filled boxes get darker border */}
              <div
                className={cn(
                  "grid grid-cols-6 gap-2 w-full max-w-sm mx-auto sm:mx-0 py-2",
                  shakeOtp && "v2-shake"
                )}
                role="group"
                aria-label="6 digit OTP"
              >
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputsRef.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    aria-label={`Digit ${idx + 1}`}
                    disabled={isLoading}
                    aria-invalid={Boolean(otpError)}
                    className={cn(
                      "w-12 h-12 rounded-[2px] border bg-white text-center font-mono font-bold text-lg text-[#141414] transition-[border-color,box-shadow] duration-150 focus:outline-none focus:border-[#141414] focus:shadow-[0_0_0_3px_rgba(20,20,20,0.10)]",
                      digit ? "border-[#141414]" : "border-[#D9D2C7]",
                      otpError && "border-[#B3261E] focus:border-[#B3261E] focus:shadow-[0_0_0_3px_rgba(179,38,30,0.12)]",
                      isLoading && "opacity-60 cursor-not-allowed"
                    )}
                  />
                ))}
              </div>

              {otpError && (
                <div
                  className={cn(
                    "flex items-center gap-1.5 text-[0.8125rem] text-[#B3261E] pt-1",
                    shakeOtp && "v2-shake"
                  )}
                >
                  <AlertCircle className="w-4 h-4 text-[#B3261E] shrink-0" aria-hidden="true" />
                  <span>{otpError}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-[13px] pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep("mobile");
                  setOtpError("");
                }}
                disabled={isLoading}
                className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] hover:text-[#141414] underline decoration-1 underline-offset-4 font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                Change number
              </button>

              {countdown > 0 ? (
                <span className="text-[0.8125rem] text-[#55504A] tabular-nums font-mono">
                  Resend code in 0:{countdown < 10 ? `0${countdown}` : countdown}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isLoading}
                  className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] hover:text-[#141414] underline decoration-1 underline-offset-4 font-medium transition-colors cursor-pointer disabled:opacity-60"
                >
                  Resend code
                </button>
              )}
            </div>

            {/* Test OTP hint */}
            <div className="flex items-center gap-2 text-[13px] text-[#55504A]">
              <Info className="w-3.5 h-3.5 text-[#8A6D1F] shrink-0" aria-hidden="true" />
              <span>Test note: Use OTP 123456 to approve payment.</span>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="luxury"
                disabled={isLoading}
                className="w-full h-12 uppercase tracking-[0.125rem] text-[0.8125rem] font-semibold flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Authorizing…</span>
                  </>
                ) : (
                  <span>Confirm Payment</span>
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
