"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import type { CartItem } from "@/types/v2";
import { useCartStore } from "@/store/v2/cartStore";
import { formatPrice } from "@/lib/v2/utils";
import { SlidePanel } from "@/components/v2/ui/SlidePanel";
import { Button } from "@/components/v2/ui/button";

// ── Memoized Row Component ──────────────────────────────────────────
interface CartItemRowProps {
  item: CartItem;
}

const CartItemRow = React.memo(function CartItemRow({ item }: CartItemRowProps) {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const lineTotal = item.price * item.quantity;

  return (
    <div className="py-4 flex gap-4 items-start transition-opacity duration-200">
      {/* Item Image with var(--image-bg) and mix-blend-multiply */}
      <div className="relative w-20 h-24 bg-[var(--image-bg,#EBE5DC)] overflow-hidden rounded-[2px] flex-shrink-0 border border-[#E2DBD0]">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="6rem"
            loading="lazy"
            className="object-cover mix-blend-multiply"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center text-[0.8125rem] text-[#55504A] font-medium uppercase tracking-wider select-none bg-[var(--image-bg,#EBE5DC)]">
            <span>VELVRA</span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[6rem]">
        <div>
          <div className="flex justify-between items-start gap-2">
            <h4 className="text-[0.875rem] font-medium text-[#141414] line-clamp-2 leading-snug">
              {item.name}
            </h4>
            <button
              type="button"
              onClick={() => removeItem(item.key)}
              aria-label={`Remove ${item.name} from bag`}
              className="text-[#55504A] hover:text-[#141414] p-0.5 rounded transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#141414] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-[0.8125rem] text-[#55504A] font-medium uppercase tracking-wider">
            <span>Size: {item.size}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              Color: {item.colorName || item.color}
            </span>
          </div>
        </div>

        {/* Quantity Stepper and Line Price */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5">
          <div className="flex items-center border border-[#E2DBD0] rounded-[2px] bg-white shrink-0">
            <button
              type="button"
              onClick={() => updateQuantity(item.key, item.quantity - 1)}
              aria-label="Decrease quantity"
              className="p-1 hover:bg-[#EBE5DC] text-[#141414] transition-colors disabled:opacity-30"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-2.5 text-[0.8125rem] font-medium text-[#141414] select-none min-w-[1.5rem] text-center">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(item.key, item.quantity + 1)}
              aria-label="Increase quantity"
              className="p-1 hover:bg-[#EBE5DC] text-[#141414] transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <p className="text-[0.875rem] font-semibold text-[#141414] whitespace-nowrap">
            {formatPrice(lineTotal)}
          </p>
        </div>
      </div>
    </div>
  );
});

// ── Memoized Header ────────────────────────────────────────────────
const CartDrawerHeader = React.memo(function CartDrawerHeader() {
  const totalCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  return (
    <div className="px-6 py-5 border-b border-[#E2DBD0] flex flex-row items-baseline gap-2 text-left space-y-0 pr-14">
      <h2 className="font-heading text-sm tracking-[0.1em] text-[#141414] uppercase">
        Shopping bag
      </h2>
      {totalCount > 0 && (
        <span className="font-body text-[0.8125rem] text-[#55504A] font-normal lowercase tracking-normal">
          {totalCount} {totalCount === 1 ? "item" : "items"}
        </span>
      )}
    </div>
  );
});

// ── Memoized Empty State ───────────────────────────────────────────
const CartEmptyState = React.memo(function CartEmptyState() {
  const router = useRouter();
  const closeCart = useCartStore((state) => state.closeCart);

  const handleContinueShopping = () => {
    closeCart();
    router.push("/v2/shop");
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-5">
      <div className="w-16 h-16 rounded-full border border-[#E2DBD0] flex items-center justify-center bg-[#EBE5DC]/50">
        <ShoppingBag className="w-7 h-7 text-[#55504A]" />
      </div>
      <div className="space-y-1.5">
        <p className="font-heading text-base uppercase tracking-[0.1em] text-[#141414]">
          Your bag is empty
        </p>
        <p className="text-[0.9375rem] text-[#55504A] max-w-[15rem] leading-relaxed">
          Explore our curated collection of timeless silhouettes.
        </p>
      </div>
      <Button
        variant="luxury"
        onClick={handleContinueShopping}
        className="mt-2 text-[0.8125rem] tracking-[0.09375rem] v2-slide-nav-link"
        style={{ "--stagger": "60" } as React.CSSProperties}
      >
        Continue Shopping
      </Button>
    </div>
  );
});

// ── Memoized Items List ────────────────────────────────────
const CartItemList = React.memo(function CartItemList() {
  const items = useCartStore((state) => state.items);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E2DBD0]">
      {items.map((item) => (
        <CartItemRow key={item.key} item={item} />
      ))}
    </div>
  );
});

// ── Memoized Footer ────────────────────────────────────────────────
const CartFooter = React.memo(function CartFooter() {
  const router = useRouter();
  const closeCart = useCartStore((state) => state.closeCart);
  const subtotal = useCartStore((state) =>
    state.items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  );

  const handleCheckout = () => {
    closeCart();
    router.push("/v2/checkout");
  };

  const handleViewCart = () => {
    closeCart();
    router.push("/v2/cart");
  };

  return (
    <div className="border-t border-[#E2DBD0] p-6 bg-[#EBE5DC]/30 space-y-4">
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-sm">
          <span className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] font-medium">
            Subtotal
          </span>
          <span className="font-heading text-base font-semibold text-[#141414]">
            {formatPrice(subtotal)}
          </span>
        </div>
        <p className="text-[0.8125rem] text-[#55504A] tracking-wide">
          Shipping and taxes calculated at checkout.
        </p>
      </div>

      <div className="space-y-2.5">
        <Button
          variant="luxury"
          onClick={handleCheckout}
          className="w-full h-12 flex items-center justify-center gap-2 group text-[0.8125rem] tracking-[0.09375rem] v2-slide-nav-link"
          style={{ "--stagger": "40" } as React.CSSProperties}
        >
          <span>Checkout</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Button>

        <div className="text-center">
          <button
            type="button"
            onClick={handleViewCart}
            className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] hover:text-[#141414] font-medium underline underline-offset-4 transition-colors v2-slide-nav-link"
            style={{ "--stagger": "80" } as React.CSSProperties}
          >
            View cart
          </button>
        </div>
      </div>
    </div>
  );
});

// ── Memoized Body ──────────────────────────────────────────────────
const CartDrawerBody = React.memo(function CartDrawerBody() {
  const isEmpty = useCartStore((state) => state.items.length === 0);

  if (isEmpty) {
    return <CartEmptyState />;
  }

  return (
    <>
      <CartItemList />
      <CartFooter />
    </>
  );
});

// ── Main CartDrawer Component ──────────────────────────────────────
export function CartDrawer() {
  const isOpen = useCartStore((state) => state.isOpen);
  const closeCart = useCartStore((state) => state.closeCart);

  return (
    <SlidePanel
      open={isOpen}
      onClose={closeCart}
      side="right"
      label="Shopping Bag"
      className="p-0 flex flex-col h-full shadow-2xl"
    >
      <CartDrawerHeader />
      <CartDrawerBody />
    </SlidePanel>
  );
}
