"use client";

import PaymentSuccessModal from "@/app/components/PaymentSuccessModal";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import Link from "next/link";
import SectionHeading from "@/app/components/SectionHeading";

function PaymentContent() {
  // Never open modal automatically on page load or refresh
  const [showSuccess, setShowSuccess] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const { lastOrder } = useSelector((state) => state.cart);
  const [paymentId, setPaymentId] = useState("");

  useEffect(() => {
    const fromParam = searchParams.get("orderNumber");
    if (fromParam) {
      setPaymentId(fromParam);
    } else if (lastOrder?.order_number) {
      setPaymentId(lastOrder.order_number);
    } else {
      try {
        const local = JSON.parse(localStorage.getItem("velvra_last_order") || "{}");
        if (local?.order_number) {
          setPaymentId(local.order_number);
        }
      } catch {}
    }
  }, [searchParams, lastOrder]);

  return (
    <div className="bg-white min-h-screen font-[Tenor_Sans] px-4 py-16 flex flex-col items-center justify-center">
      <SectionHeading title="Payment" />
      <div className="text-center max-w-md mx-auto">
        <p className="text-gray-600 mb-6">
          {paymentId
            ? `Order reference: ${paymentId}`
            : "No active payment transaction found."}
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/checkout"
            className="px-6 py-3 bg-[#111111] hover:bg-[#333333] text-white text-xs uppercase tracking-[2px] rounded"
          >
            Go to Checkout
          </Link>
          <Link
            href="/order-success"
            className="px-6 py-3 border border-[#111111] text-[#111111] hover:bg-gray-100 text-xs uppercase tracking-[2px] rounded"
          >
            Order Details
          </Link>
        </div>
      </div>

      <PaymentSuccessModal
        isOpen={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          router.push("/order-success");
        }}
        paymentId={paymentId}
      />
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-[Tenor_Sans]">Loading...</div>}>
      <PaymentContent />
    </Suspense>
  );
}
