"use client";
import { useTopToBottomModalAnimation } from "../hooks/useTopTuBottomModelAnimation";
import { useRef } from "react";
import PaymentSuccessModalContent from "./PaymentSuccessModalContent";
import { useDispatch, useSelector } from "react-redux";
import {
  setShowError,
  setSubmitted,
} from "../redux/features/PaymentSuccessModalSlice";

export default function PaymentSuccessModal({
  isOpen,
  onClose,
  paymentId = "15263541",
  title = "Payment Success",
  message = "Your payment was success",
  idLabel = "Payment ID",
}) {
  const dispatch = useDispatch();

  const { selectedRating } = useSelector((state) => state.paymentSuccessModal);

  const containerRef = useRef(null);

  const handleSubmit = () => {
    if (!selectedRating) {
      dispatch(setShowError(true));
      return;
    }
    dispatch(setSubmitted(true));
    setTimeout(() => {
      onClose?.();
    }, 1200);
  };

  const handleBackToHome = () => {
    onClose?.();
  };

  const { closeModal } = useTopToBottomModalAnimation({
    isOpen,
    containerRef,
    onClose,
  });

  if (!isOpen) return null;
  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Payment success modal"
      className="fixed inset-0 z-50 flex items-center justify-center px-4 md:px-8"
    >
      {/* Backdrop */}
      <div
        className="model-container absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={closeModal}
        aria-hidden="true"
      />

      {/* Modal Content */}
      <PaymentSuccessModalContent
        closeModal={closeModal}
        paymentId={paymentId}
        handleSubmit={handleSubmit}
        handleBackToHome={handleBackToHome}
        title={title}
        message={message}
        idLabel={idLabel}
      />
    </div>
  );
}
