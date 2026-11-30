import type { Metadata } from "next";
import { CheckoutView } from "@/components/v2/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout | VELVRA",
  description: "Secure one-page checkout for your bespoke VELVRA luxury garments.",
};

export default function V2CheckoutPage() {
  return (
    <div className="flex-1 v2-container v2-page-top">
      <div className="border-b border-[#E2DBD0] pb-6 mb-8 md:mb-10">
        <span className="text-[0.75rem] md:text-[0.8125rem] uppercase tracking-[0.125rem] text-[#8A6D1F] font-semibold block mb-2">
          Bespoke Atelier Checkout
        </span>
        <h1 className="text-2xl md:text-4xl uppercase tracking-[0.1875rem] font-light text-[#0A0A0A]">
          Finalize Your Order
        </h1>
      </div>

      <CheckoutView />
    </div>
  );
}
