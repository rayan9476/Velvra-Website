"use client";
import { useRef, useState } from "react";
import { z } from "zod";
import ModelCloseButton from "./ModelCloseButton";
import DividerSVG from "./DividerSVG";
import { useTopToBottomModalAnimation } from "../hooks/useTopTuBottomModelAnimation";

const mobileSchema = z
  .string()
  .regex(/^03\d{9}$/, { message: "Enter a valid Pakistani mobile number (03XX XXXXXXX)" });

const TEST_OTP = "123456";

export default function JazzCashModal({ isOpen, onSuccess, onFailure, onCancel }) {
  const containerRef = useRef(null);
  const [step, setStep] = useState("mobile"); // "mobile" | "otp"
  const [mobile, setMobile] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [loading, setLoading] = useState(false);

  const { closeModal } = useTopToBottomModalAnimation({
    isOpen,
    containerRef,
    onClose: onCancel,
  });

  if (!isOpen) return null;

  const handleCancel = () => {
    closeModal();
    onCancel?.();
  };

  const handleMobileSubmit = (e) => {
    e.preventDefault();
    const digits = mobile.replace(/\s/g, "");
    const result = mobileSchema.safeParse(digits);
    if (!result.success) {
      setMobileError(result.error.errors[0].message);
      return;
    }
    setMobileError("");
    setStep("otp");
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      setOtpError("Please enter the OTP.");
      return;
    }

    const digits = mobile.replace(/\s/g, "");

    // Simulate: number ending 0000 always fails
    if (digits.endsWith("0000")) {
      setOtpError("");
      setLoading(true);
      await new Promise((r) => setTimeout(r, 1000));
      setLoading(false);
      onFailure?.("JazzCash payment failed: number ending in 0000 is not allowed.");
      return;
    }

    // Wrong OTP
    if (otp.trim() !== TEST_OTP) {
      setOtpError("Incorrect OTP. Please try again.");
      return;
    }

    // Correct OTP + valid number = success
    setOtpError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    onSuccess?.(digits);
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="JazzCash payment modal"
      className="fixed inset-0 z-50 flex items-center justify-center px-4 md:px-8"
    >
      {/* Backdrop */}
      <div
        className="model-container absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={handleCancel}
        aria-hidden="true"
      />

      {/* Modal Content */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="jazzcash-modal-title"
        className="model-content relative bg-white w-full max-w-[340px] md:max-w-[400px] lg:max-w-[440px] xl:max-w-[480px] 2xl:max-w-[520px] 3xl:max-w-[560px] rounded-sm z-10 overflow-hidden"
      >
        {/* Close Button */}
        <ModelCloseButton closeModal={handleCancel} />

        <section className="px-6 md:px-8 lg:px-10 pt-8 md:pt-10 pb-6 md:pb-8">
          {/* Heading */}
          <header>
            <h2
              id="jazzcash-modal-title"
              className="font-[Tenor_Sans] font-normal text-[#111111] text-center tracking-[4px] md:tracking-[5px] uppercase text-[14px] md:text-[16px] lg:text-[18px] xl:text-[20px] 2xl:text-[22px] 3xl:text-[24px] mb-7 md:mb-8"
            >
              {step === "mobile" ? "JazzCash Payment" : "Confirm Payment"}
            </h2>
          </header>

          {/* JazzCash Logo / Icon area */}
          <div className="flex items-center justify-center mb-6 md:mb-7" aria-hidden="true">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-[#F7F7F7] flex items-center justify-center border border-[#EEEEEE]">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#DD8560"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                <line x1="12" y1="18" x2="12.01" y2="18" />
              </svg>
            </div>
          </div>

          {/* Step: Mobile Number */}
          {step === "mobile" && (
            <form onSubmit={handleMobileSubmit} noValidate>
              <div className="mb-5">
                <label
                  htmlFor="jc-mobile"
                  className="block font-[Tenor_Sans] font-normal text-[#111111] text-[12px] md:text-[13px] tracking-[2px] uppercase mb-2"
                >
                  Mobile Number
                </label>
                <input
                  id="jc-mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value);
                    if (mobileError) setMobileError("");
                  }}
                  placeholder="03XX XXXXXXX"
                  disabled={loading}
                  className="w-full border border-[#DDDDDD] bg-white rounded-sm px-4 py-3 text-[#111111] font-[Tenor_Sans] text-[13px] md:text-[14px] tracking-wide focus:outline-none focus:border-[#111111] transition-colors"
                />
                {mobileError && (
                  <p className="text-red-500 text-[11px] md:text-[12px] mt-1 tracking-wide">
                    {mobileError}
                  </p>
                )}
                <p className="text-[#AAAAAA] text-[11px] md:text-[12px] mt-1.5 tracking-wide font-[Tenor_Sans]">
                  Format: 03XX XXXXXXX &nbsp;·&nbsp; A number ending in 0000 will always fail.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 mb-6" aria-hidden="true">
                <DividerSVG className="w-[7rem] md:w-[8rem] lg:w-[9rem] xl:w-[10rem] 2xl:w-[18rem]" />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#111111] hover:bg-[#DD8560] text-white transition-all duration-200 py-4 md:py-5"
              >
                <span className="font-[Tenor_Sans] font-normal tracking-[3px] md:tracking-[4px] uppercase text-[12px] md:text-[13px] lg:text-[14px]">
                  Continue
                </span>
              </button>
            </form>
          )}

          {/* Step: OTP */}
          {step === "otp" && (
            <form onSubmit={handleOtpSubmit} noValidate>
              <div className="mb-5">
                <p className="font-[Tenor_Sans] font-normal text-[#888888] text-[12px] md:text-[13px] tracking-wide text-center mb-4">
                  An OTP has been sent to{" "}
                  <span className="text-[#111111]">{mobile}</span>
                </p>
                <label
                  htmlFor="jc-otp"
                  className="block font-[Tenor_Sans] font-normal text-[#111111] text-[12px] md:text-[13px] tracking-[2px] uppercase mb-2"
                >
                  Enter OTP
                </label>
                <input
                  id="jc-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, ""));
                    if (otpError) setOtpError("");
                  }}
                  placeholder="6-digit OTP"
                  disabled={loading}
                  className="w-full border border-[#DDDDDD] bg-white rounded-sm px-4 py-3 text-[#111111] font-[Tenor_Sans] text-[13px] md:text-[14px] tracking-widest text-center focus:outline-none focus:border-[#111111] transition-colors"
                />
                {otpError && (
                  <p className="text-red-500 text-[11px] md:text-[12px] mt-1 tracking-wide">
                    {otpError}
                  </p>
                )}
                <p className="text-[#AAAAAA] text-[11px] md:text-[12px] mt-1.5 tracking-wide font-[Tenor_Sans]">
                  Test hint: enter <strong>123456</strong> to succeed.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 mb-6" aria-hidden="true">
                <DividerSVG className="w-[7rem] md:w-[8rem] lg:w-[9rem] xl:w-[10rem] 2xl:w-[18rem]" />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setStep("mobile"); setOtp(""); setOtpError(""); }}
                  disabled={loading}
                  className="flex-1 border border-[#DDDDDD] hover:border-[#111111] text-[#111111] cursor-pointer transition-all duration-200 py-4 md:py-5"
                >
                  <span className="font-[Tenor_Sans] font-normal tracking-[3px] md:tracking-[4px] uppercase text-[12px] md:text-[13px] lg:text-[14px]">
                    Back
                  </span>
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#111111] hover:bg-[#DD8560] text-white cursor-pointer transition-all duration-200 py-4 md:py-5"
                >
                  <span className="font-[Tenor_Sans] font-normal tracking-[3px] md:tracking-[4px] uppercase text-[12px] md:text-[13px] lg:text-[14px]">
                    {loading ? "Processing..." : "Pay Now"}
                  </span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
