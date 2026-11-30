"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCartStore } from "@/store/v2/cartStore";
import type { CartItem } from "@/types/v2";
import { formatPrice } from "@/lib/v2/utils";
import { Button } from "@/components/v2/ui/button";

const FREE_SHIPPING_THRESHOLD = 10000;

// ── Memoized Cart Item Row ──────────────────────────────────────────
interface CartItemRowProps {
  item: CartItem;
}

const CartPageItemRow = React.memo(function CartPageItemRow({ item }: CartItemRowProps) {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const maxStock = Math.min(10, item.stock != null && item.stock > 0 ? item.stock : 10);
  const linePrice = item.price * item.quantity;
  const productHref = item.slug ? `/v2/product/${item.slug}` : "/v2/shop";

  return (
    <div className="py-6 sm:py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 md:gap-6 border-b border-[#E2DBD0] transition-colors">
      <div className="flex items-center gap-4 md:gap-6 w-full sm:w-auto flex-1 min-w-0">
        {/* Product Image */}
        <Link
          href={productHref}
          className="relative w-20 h-28 sm:w-24 sm:h-32 flex-shrink-0 bg-[var(--image-bg,#EBE5DC)] rounded-[2px] overflow-hidden border border-[#E2DBD0] block group"
        >
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="(max-width: 640px) 5rem, 6rem"
              className="object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[0.75rem] text-[#55504A] font-medium tracking-wider">
              VELVRA
            </div>
          )}
        </Link>

        {/* Product Information */}
        <div className="flex-1 min-w-0 space-y-1 sm:space-y-2">
          <Link
            href={productHref}
            className="block text-[0.9375rem] md:text-[1rem] font-medium text-[#0A0A0A] hover:text-[#55504A] transition-colors truncate"
          >
            {item.name}
          </Link>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-[#55504A] uppercase tracking-wider">
            <span>Size: <span className="font-semibold text-[#0A0A0A]">{item.size}</span></span>
            <span className="text-[#C8BFB0]">•</span>
            <span className="inline-flex items-center gap-1.5">
              Color:
              <span
                className="w-3 h-3 rounded-full border border-black/20 inline-block align-middle"
                style={{ backgroundColor: item.color }}
              />
              <span className="font-semibold text-[#0A0A0A]">{item.colorName || item.color}</span>
            </span>
          </div>

          <p className="text-[0.875rem] text-[#55504A] sm:hidden font-medium pt-1">
            {formatPrice(item.price)} each
          </p>
        </div>
      </div>

      {/* Stepper, Remove & Price Controls */}
      <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 md:gap-8 w-full sm:w-auto pt-2 sm:pt-0">
        {/* Quantity Stepper (1 to 10, never above stock) */}
        <div className="flex items-center border border-[#E2DBD0] rounded-[2px] bg-white">
          <button
            type="button"
            onClick={() => updateQuantity(item.key, Math.max(1, item.quantity - 1))}
            disabled={item.quantity <= 1}
            aria-label={`Decrease quantity of ${item.name}`}
            className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center text-[#0A0A0A] hover:bg-[#EBE5DC] transition-colors disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A]"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span
            aria-label={`Quantity ${item.quantity}`}
            className="w-10 sm:w-9 text-center text-[0.875rem] font-semibold text-[#0A0A0A] select-none"
          >
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => updateQuantity(item.key, Math.min(maxStock, item.quantity + 1))}
            disabled={item.quantity >= maxStock}
            aria-label={`Increase quantity of ${item.name}`}
            className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center text-[#0A0A0A] hover:bg-[#EBE5DC] transition-colors disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A]"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Line Price */}
        <div className="text-right min-w-[5.5rem]">
          <p className="text-[0.9375rem] md:text-[1.0625rem] font-semibold text-[#0A0A0A]">
            {formatPrice(linePrice)}
          </p>
        </div>

        {/* Remove Button */}
        <button
          type="button"
          onClick={() => removeItem(item.key)}
          aria-label={`Remove ${item.name} from cart`}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#55504A] hover:text-[#B3261E] transition-colors rounded-[2px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A]"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
});

// ── Free Delivery Bar ───────────────────────────────────────────────
function FreeDeliveryBar({ subtotal }: { subtotal: number }) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressRatio = Math.min(1, Math.max(0, subtotal / FREE_SHIPPING_THRESHOLD));

  return (
    <div className="bg-[#EBE5DC]/40 border border-[#E2DBD0] p-4 rounded-[2px] mb-8 space-y-2">
      <div className="flex justify-between items-center text-[0.8125rem] md:text-[0.875rem]">
        <span className="text-[#0A0A0A] font-medium">
          {remaining === 0 ? (
            <span className="text-[#2E6930] font-semibold">
              You unlocked complimentary standard delivery
            </span>
          ) : (
            <span>
              Add <strong className="font-semibold text-[#0A0A0A]">{formatPrice(remaining)}</strong> more to unlock complimentary delivery
            </span>
          )}
        </span>
        <span className="text-[#55504A] text-[0.75rem] uppercase tracking-wider font-semibold">
          Threshold: {formatPrice(FREE_SHIPPING_THRESHOLD)}
        </span>
      </div>

      {/* Progress track with scaleX */}
      <div className="w-full h-1.5 bg-[#E2DBD0] rounded-full overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-[#0A0A0A] origin-left transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${progressRatio})` }}
        />
      </div>
    </div>
  );
}

// ── Empty State ─────────────────────────────────────────────────────
function CartEmptyState() {
  return (
    <div className="py-20 md:py-28 text-center max-w-md mx-auto space-y-6">
      <div className="w-20 h-20 mx-auto rounded-full border border-[#E2DBD0] bg-[#EBE5DC]/50 flex items-center justify-center">
        <ShoppingBag className="w-9 h-9 text-[#55504A]" />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl md:text-2xl font-light tracking-[0.125rem] uppercase text-[#0A0A0A]">
          Your bag is empty
        </h2>
        <p className="text-[0.9375rem] text-[#55504A] leading-relaxed">
          Discover our curated collection of luxury menswear and essentials tailored for your wardrobe.
        </p>
      </div>
      <div className="pt-2">
        <Link href="/v2/shop">
          <Button variant="luxury" className="px-8 min-h-[44px]">
            Explore Collection
          </Button>
        </Link>
      </div>
    </div>
  );
}

// ── Main Cart View ──────────────────────────────────────────────────
export function CartView() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const items = useCartStore((state) => state.items);
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  if (!mounted) {
    return (
      <div className="animate-pulse space-y-8 py-8">
        <div className="h-8 bg-[#EBE5DC] w-48 rounded-[2px]" />
        <div className="h-24 bg-[#EBE5DC] w-full rounded-[2px]" />
        <div className="h-40 bg-[#EBE5DC] w-full rounded-[2px]" />
      </div>
    );
  }

  if (items.length === 0) {
    return <CartEmptyState />;
  }

  return (
    <div className="space-y-8">
      {/* Free delivery announcement bar */}
      <FreeDeliveryBar subtotal={subtotal} />

      {/* Grid: Cart items list + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Items */}
        <section aria-label="Shopping bag items" className="lg:col-span-8 divide-y divide-transparent">
          <div className="border-t border-[#E2DBD0]">
            {items.map((item) => (
              <CartPageItemRow key={item.key} item={item} />
            ))}
          </div>

          <div className="pt-6 flex justify-between items-center">
            <Link
              href="/v2/shop"
              className="inline-flex items-center text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] hover:text-[#0A0A0A] font-semibold underline underline-offset-4 transition-colors min-h-[44px]"
            >
              ← Continue shopping
            </Link>
          </div>
        </section>

        {/* Right Column: Order Summary Card */}
        <aside
          aria-label="Order summary"
          className="lg:col-span-4 bg-[#F5F0E8] border border-[#E2DBD0] rounded-[2px] p-6 md:p-8 space-y-6 sticky top-28"
        >
          <h2 className="text-[1.0625rem] font-semibold uppercase tracking-[0.125rem] text-[#0A0A0A] border-b border-[#E2DBD0] pb-4">
            Summary
          </h2>

          <div className="space-y-3.5 text-[0.875rem]">
            <div className="flex justify-between items-center text-[#55504A]">
              <span>Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})</span>
              <span className="font-medium text-[#0A0A0A]">{formatPrice(subtotal)}</span>
            </div>

            <div className="flex justify-between items-center text-[#55504A]">
              <span>GST 17%</span>
              <span className="text-[#55504A] italic text-[0.8125rem]">Calculated at checkout</span>
            </div>

            <div className="flex justify-between items-center text-[#55504A]">
              <span>Delivery</span>
              <span className="font-medium text-[#2E6930]">Free</span>
            </div>
          </div>

          <div className="border-t border-[#E2DBD0] pt-4 flex justify-between items-center">
            <span className="text-[0.9375rem] font-semibold uppercase tracking-[0.0625rem] text-[#0A0A0A]">
              Estimated Total
            </span>
            <span className="text-[1.25rem] font-semibold text-[#0A0A0A]">
              {formatPrice(subtotal)}
            </span>
          </div>

          <div className="space-y-3 pt-2">
            <Button
              variant="luxury"
              onClick={() => router.push("/v2/checkout")}
              className="w-full min-h-[48px] text-[0.875rem] tracking-[0.09375rem] uppercase font-semibold flex items-center justify-center gap-2 group"
            >
              <span>Checkout</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Button>

            <p className="text-[0.75rem] text-[#55504A] text-center leading-relaxed">
              Taxes calculated at the next step. Fast, secure checkout.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
