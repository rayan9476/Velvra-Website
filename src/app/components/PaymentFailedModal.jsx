"use client";
import { useRef } from "react";
import ModelCloseButton from "./ModelCloseButton";
import DividerSVG from "./DividerSVG";
import { useTopToBottomModalAnimation } from "../hooks/useTopTuBottomModelAnimation";

export default function PaymentFailedModal({
  isOpen,
  onClose,
  onTryAgain,
  onBackToCart,
  title = "Payment Failed",
  message = "Your card was declined.",
  detail = "Please check your card details or try a different payment method.",
}) {
  const containerRef = useRef(null);

  const { closeModal } = useTopToBottomModalAnimation({
    isOpen,
    containerRef,
    onClose,
  });

  if (!isOpen) return null;

  const handleTryAgain = () => {
    closeModal();
    onTryAgain?.();
  };

  const handleBackToCart = () => {
    closeModal();
    onBackToCart?.();
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Payment failed modal"
      className="fixed inset-0 z-50 flex items-center justify-center px-4 md:px-8"
    >
      {/* Backdrop */}
      <div
        className="model-container absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={closeModal}
        aria-hidden="true"
      />

      {/* Modal Content */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-failed-title"
        className="model-content relative bg-white w-full max-w-[340px] md:max-w-[400px] lg:max-w-[440px] xl:max-w-[480px] 2xl:max-w-[520px] 3xl:max-w-[560px] rounded-sm z-10 overflow-hidden"
      >
        {/* Close Button */}
        <ModelCloseButton closeModal={closeModal} />

        <section className="px-6 md:px-8 lg:px-10 pt-8 md:pt-10 pb-6 md:pb-8">
          {/* Heading */}
          <header>
            <h2
              id="payment-failed-title"
              className="font-[Tenor_Sans] font-normal text-[#111111] text-center tracking-[4px] md:tracking-[5px] uppercase text-[14px] md:text-[16px] lg:text-[18px] xl:text-[20px] 2xl:text-[22px] 3xl:text-[24px] mb-7 md:mb-8"
            >
              {title}
            </h2>
          </header>

          {/* Failed Icon */}
          <div
            className="flex items-center justify-center mb-6 md:mb-7 relative"
            aria-hidden="true"
          >
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-red-50 flex items-center justify-center border border-red-200">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#DC2626"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
          </div>

          {/* Failed Text */}
          <div className="text-center mb-5 md:mb-6">
            <p className="font-[Tenor_Sans] font-normal text-[#111111] text-[14px] md:text-[15px] lg:text-[16px] xl:text-[17px] 2xl:text-[18px] 3xl:text-[19px] tracking-wide mb-1">
              {message}
            </p>
            {detail && (
              <p className="font-[Tenor_Sans] font-normal text-[#AAAAAA] text-[12px] md:text-[13px] lg:text-[14px] xl:text-[15px] 2xl:text-[16px] 3xl:text-[17px] tracking-wide">
                {detail}
              </p>
            )}
          </div>

          {/* Divider with Diamond */}
          <div
            className="flex items-center justify-center gap-3"
            aria-hidden="true"
          >
            <DividerSVG className="w-[7rem] md:w-[8rem] lg:w-[9rem] xl:w-[10rem] 2xl:w-[18rem]" />
          </div>
        </section>

        {/* Action Buttons */}
        <footer
          className="flex border-t border-[#EEEEEE]"
          aria-label="Modal actions"
        >
          <button
            type="button"
            onClick={handleTryAgain}
            aria-label="Try again"
            className="flex-1 bg-[#111111] hover:bg-[#DD8560] text-white cursor-pointer transition-all duration-200 py-4 md:py-5"
          >
            <span className="font-[Tenor_Sans] font-normal tracking-[3px] md:tracking-[4px] uppercase text-[12px] md:text-[13px] lg:text-[14px] xl:text-[15px] 2xl:text-[16px] 3xl:text-[17px]">
              Try Again
            </span>
          </button>

          <div className="w-[1px] bg-[#EEEEEE]" aria-hidden="true" />

          <button
            type="button"
            onClick={handleBackToCart}
            aria-label="Back to cart"
            className="flex-1 bg-white hover:bg-[#111111] hover:text-white text-[#111111] cursor-pointer transition-all duration-200 py-4 md:py-5"
          >
            <span className="font-[Tenor_Sans] font-normal tracking-[3px] md:tracking-[4px] uppercase text-[12px] md:text-[13px] lg:text-[14px] xl:text-[15px] 2xl:text-[16px] 3xl:text-[17px]">
              Back to Cart
            </span>
          </button>
        </footer>
      </div>
    </div>
  );
}
