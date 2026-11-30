"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Minus, Plus, Check } from "lucide-react";
import type { Product, ProductColor } from "@/types/v2";
import { formatPrice, cn, renderSafeHeadingText } from "@/lib/v2/utils";
import { Badge } from "@/components/v2/ui/badge";
import { FieldError } from "@/components/v2/ui/field-error";
import { useCartStore } from "@/store/v2/cartStore";
import { ProductAccordions } from "./ProductAccordions";

interface ProductDetailsProps {
  product: Product;
}

export function ProductDetails({ product }: ProductDetailsProps) {
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(
    product.colors?.length === 1 ? product.colors[0] ?? null : null
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(
    product.sizes?.length === 1 ? product.sizes[0] ?? null : null
  );
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  // Validation errors & shake triggers
  const [sizeError, setSizeError] = useState(false);
  const [colorError, setColorError] = useState(false);
  const [shakeSize, setShakeSize] = useState(false);
  const [shakeColor, setShakeColor] = useState(false);

  // Cart store actions
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const cartItems = useCartStore((state) => state.items);

  // Refs for scroll and intersection observation
  const mainButtonRef = useRef<HTMLButtonElement>(null);
  const selectorsRef = useRef<HTMLDivElement>(null);
  const [isMainButtonVisible, setIsMainButtonVisible] = useState(true);

  // Observe main Add to Bag button visibility for mobile sticky bar
  useEffect(() => {
    const el = mainButtonRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsMainButtonVisible(entry?.isIntersecting ?? true);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);


  const isSoldOut = product.stock <= 0;

  // Ensure page content has bottom padding when mobile sticky bar is active
  useEffect(() => {
    const isShown = !isMainButtonVisible && !isSoldOut;
    if (isShown) {
      document.documentElement.classList.add("v2-product-sticky-bar-active");
    } else {
      document.documentElement.classList.remove("v2-product-sticky-bar-active");
    }
    return () => {
      document.documentElement.classList.remove("v2-product-sticky-bar-active");
    };
  }, [isMainButtonVisible, isSoldOut]);

  const hasSizes = Boolean(product.sizes && product.sizes.length > 0);
  const hasColors = Boolean(product.colors && product.colors.length > 0);

  const isMissingSqlId = !product.sqlId || product.sqlId <= 0;
  const maxAllowedQuantity = Math.max(1, Math.min(product.stock, 10));

  const hasDiscount = Boolean(
    product.compareAtPrice && product.compareAtPrice > product.price
  );
  const percentSaved = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) *
          100
      )
    : 0;

  // Stock status text
  const getStockStatus = () => {
    if (isSoldOut) {
      return (
        <span className="text-[0.8125rem] text-[#55504A] uppercase tracking-[0.09375rem] font-medium">
          Sold out
        </span>
      );
    }
    if (product.stock <= 5) {
      return (
        <span className="text-[0.8125rem] text-[#8A6D1F] uppercase tracking-[0.09375rem] font-semibold">
          Only {product.stock} left
        </span>
      );
    }
    return (
      <span className="text-[0.8125rem] text-[#141414] uppercase tracking-[0.09375rem] font-medium">
        In stock
      </span>
    );
  };

  const handleAddToCart = () => {
    if (isSoldOut || isMissingSqlId || isAdding) return;

    let hasValidationError = false;

    // Validate size selection if sizes exist
    if (hasSizes && !selectedSize) {
      setSizeError(true);
      setShakeSize(true);
      setTimeout(() => setShakeSize(false), 500);
      hasValidationError = true;
    } else {
      setSizeError(false);
    }

    // Validate color selection if colors exist
    if (hasColors && !selectedColor) {
      setColorError(true);
      setShakeColor(true);
      setTimeout(() => setShakeColor(false), 500);
      hasValidationError = true;
    } else {
      setColorError(false);
    }

    if (hasValidationError) {
      selectorsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    // Check stock limit against existing items in cart
    const existingInCart = cartItems
      .filter((item) => item.productId === product.sqlId)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (existingInCart + quantity > product.stock) {
      toast.error(
        `Cannot add more than ${product.stock} items. You already have ${existingInCart} in your bag.`
      );
      return;
    }

    setIsAdding(true);

    const sizeToUse = selectedSize || "One Size";
    const colorToUse = selectedColor?.hex || "#000000";
    const colorNameToUse = selectedColor?.name || undefined;

    const added = addItem({
      productId: product.sqlId!,
      sanityId: product._id,
      name: product.name,
      price: product.price,
      quantity,
      size: sizeToUse,
      color: colorToUse,
      colorName: colorNameToUse,
      image: product.images[0]?.url || "",
      slug: product.slug,
      stock: product.stock,
    });

    if (added) {
      toast.success("Added to bag");
      openCart();
    } else {
      toast.error("Could not add product to bag");
    }

    setTimeout(() => {
      setIsAdding(false);
    }, 400);
  };

  return (
    <div className="w-full flex flex-col space-y-6">
      {/* Breadcrumb: Home / Shop / Category */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A]">
        <Link href="/v2" className="hover:text-[#141414] transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/v2/shop" className="hover:text-[#141414] transition-colors">
          Shop
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/v2/shop?category=${encodeURIComponent(product.category.slug)}`}
              className="text-[#8A6D1F] font-semibold hover:underline transition-all"
            >
              {product.category.title}
            </Link>
          </>
        )}
      </nav>

      {/* Category Label & Product Name */}
      <div className="space-y-1.5">
        {product.category && (
          <span className="text-[0.8125rem] uppercase tracking-[0.12em] font-semibold text-[#8A6D1F] block">
            {product.category.title}
          </span>
        )}
        <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[0.05em] text-[#141414] font-medium leading-tight">
          {renderSafeHeadingText(product.name)}
        </h1>
      </div>

      {/* Price, Compare Price, Sale Badge & Stock Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-1 border-b border-[#E2DBD0]">
        <div className="flex items-center gap-3">
          <span className="text-xl sm:text-2xl font-semibold text-[#141414]">
            {formatPrice(product.price)}
          </span>
          {hasDiscount && product.compareAtPrice && (
            <span className="text-base text-[#55504A] line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
          {hasDiscount && (
            <Badge variant="gold" className="text-[0.75rem] font-semibold px-2 py-0.5">
              Sale {percentSaved}%
            </Badge>
          )}
        </div>
        <div>{getStockStatus()}</div>
      </div>

      {/* Short Description */}
      {product.description && (
        <p className="text-[0.9375rem] text-[#55504A] leading-relaxed max-w-[65ch]">
          {product.description}
        </p>
      )}

      {/* Selectors container for validation focus */}
      <div ref={selectorsRef} className="space-y-6 pt-2">
        {/* Color Swatches */}
        {hasColors && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#141414]">
                Color:{" "}
                <span className="font-normal text-[#55504A]">
                  {selectedColor?.name || "Select color"}
                </span>
              </span>
              {sizeError && !selectedColor && (
                <span className="text-[0.75rem] text-red-600 font-medium">Required</span>
              )}
            </div>

            <div
              className={cn(
                "flex items-center gap-3 transition-transform duration-200",
                shakeColor && "translate-x-1 animate-pulse"
              )}
            >
              {product.colors.map((c) => {
                const isSelected = selectedColor?.name === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      setSelectedColor(c);
                      setColorError(false);
                    }}
                    title={c.name}
                    aria-label={`Select color ${c.name}`}
                    className={cn(
                      "w-8 h-8 rounded-full border border-[#141414]/20 transition-all duration-200 cursor-pointer relative flex items-center justify-center",
                      isSelected
                        ? "ring-2 ring-offset-2 ring-[#141414] scale-105"
                        : "hover:scale-105 opacity-90 hover:opacity-100"
                    )}
                    style={{ backgroundColor: c.hex }}
                  >
                    {isSelected && (
                      <Check
                        className={cn(
                          "w-3.5 h-3.5",
                          c.hex.toLowerCase() === "#ffffff" || c.hex.toLowerCase() === "#f5f0e8" || c.hex.toLowerCase() === "#f2efe6"
                            ? "text-[#141414]"
                            : "text-white"
                        )}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <FieldError id="product-color-error" message={colorError ? "Please select a color" : undefined} />
          </div>
        )}

        {/* Size Buttons */}
        {hasSizes && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#141414]">
                Size
              </span>
              {selectedSize && (
                <span className="text-[0.8125rem] text-[#55504A] font-medium">
                  {selectedSize}
                </span>
              )}
            </div>

            <div
              className={cn(
                "flex flex-wrap gap-2 transition-transform duration-200",
                shakeSize && "translate-x-1 animate-pulse"
              )}
            >
              {product.sizes.map((s) => {
                const isSelected = selectedSize === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSelectedSize(s);
                      setSizeError(false);
                    }}
                    aria-label={`Select size ${s}`}
                    className={cn(
                      "min-w-[44px] h-11 px-3.5 border rounded-none text-[0.8125rem] uppercase tracking-wider font-medium transition-all duration-200 cursor-pointer select-none",
                      isSelected
                        ? "bg-[#141414] text-[#FAF8F5] border-[#141414]"
                        : "bg-transparent text-[#141414] border-[#E2DBD0] hover:border-[#141414]"
                    )}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            <FieldError id="product-size-error" message={sizeError ? "Please select a size" : undefined} />
          </div>
        )}

        {/* Quantity Stepper */}
        {!isSoldOut && (
          <div className="space-y-2">
            <span className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#141414] block">
              Quantity
            </span>
            <div className="flex items-center border border-[#E2DBD0] w-fit rounded-none bg-[#F5F0E8]">
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="w-10 h-10 flex items-center justify-center text-[#141414] hover:bg-[#EBE5DC] transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-12 text-center text-[0.875rem] font-semibold text-[#141414] select-none">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.min(maxAllowedQuantity, prev + 1))}
                disabled={quantity >= maxAllowedQuantity}
                aria-label="Increase quantity"
                className="w-10 h-10 flex items-center justify-center text-[#141414] hover:bg-[#EBE5DC] transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Add to Bag Button */}
      <div className="pt-2">
        <button
          ref={mainButtonRef}
          type="button"
          onClick={handleAddToCart}
          disabled={isSoldOut || isMissingSqlId || isAdding}
          className={cn(
            "w-full h-12 uppercase tracking-[0.12em] font-medium text-[0.8125rem] transition-all duration-200 cursor-pointer select-none rounded-none flex items-center justify-center",
            isSoldOut || isMissingSqlId
              ? "bg-[#EBE5DC] text-[#55504A] border border-[#E2DBD0] cursor-not-allowed opacity-80"
              : "bg-[#141414] text-[#FAF8F5] hover:bg-[#222222] active:scale-[0.99]"
          )}
        >
          {isAdding
            ? "Adding..."
            : isSoldOut
            ? "Sold Out"
            : isMissingSqlId
            ? "Not Available Yet"
            : "Add to Bag"}
        </button>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      {!isMainButtonVisible && !isSoldOut && (
        <>
          <div
            className="fixed bottom-0 left-0 right-0 z-40 bg-[#F5F0E8] border-t border-[#E2DBD0] px-4 pt-3 md:hidden shadow-xl flex items-center justify-between gap-4 animate-in slide-in-from-bottom-2 duration-200"
            style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
          >
            <div className="min-w-0">
              <p className="text-[0.8125rem] font-medium text-[#141414] truncate">
                {product.name}
              </p>
              <p className="text-[0.875rem] font-semibold text-[#141414]">
                {formatPrice(product.price)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isSoldOut || isMissingSqlId || isAdding}
              className={cn(
                "shrink-0 h-11 px-6 uppercase tracking-[0.1em] font-medium text-[0.8125rem] rounded-none transition-colors",
                isMissingSqlId
                  ? "bg-[#EBE5DC] text-[#55504A] cursor-not-allowed"
                  : "bg-[#141414] text-[#FAF8F5] hover:bg-[#222222]"
              )}
            >
              {isMissingSqlId ? "Unavailable" : "Add to Bag"}
            </button>
          </div>
          <div
            className="md:hidden w-full pointer-events-none"
            style={{ height: "calc(4.5rem + env(safe-area-inset-bottom))" }}
            aria-hidden="true"
          />
        </>
      )}

      {/* Accordions: Details, Delivery & Returns, Payment */}
      <ProductAccordions description={product.description} />
    </div>
  );
}
