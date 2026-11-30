import type { Metadata } from "next";
import { CartView } from "@/components/v2/cart/CartView";

export const metadata: Metadata = {
  title: "Shopping Bag | VELVRA",
  description: "Review items in your bespoke VELVRA shopping bag and proceed to checkout.",
};

export default function V2CartPage() {
  return (
    <div className="flex-1 v2-container v2-page-top">
      <div className="border-b border-[#E2DBD0] pb-6 mb-8 md:mb-12">
        <span className="text-[0.75rem] md:text-[0.8125rem] uppercase tracking-[0.125rem] text-[#8A6D1F] font-semibold block mb-2">
          Your Selection
        </span>
        <h1 className="text-2xl md:text-4xl uppercase tracking-[0.1875rem] font-light text-[#0A0A0A]">
          Shopping Bag
        </h1>
      </div>

      <CartView />
    </div>
  );
}
