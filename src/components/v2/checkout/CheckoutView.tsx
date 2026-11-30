"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ShoppingBag,
  CreditCard,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Truck,
  Building2,
  Clock,
  Lock,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useCartStore } from "@/store/v2/cartStore";
import { useAuthStore } from "@/store/v2/authStore";
import { useOrderSummaryStore } from "@/store/v2/orderSummaryStore";
import { cartApi, ordersApi } from "@/lib/v2/api";
import { formatPrice } from "@/lib/v2/utils";
import { Button } from "@/components/v2/ui/button";
import { Input } from "@/components/v2/ui/input";
import { Label } from "@/components/v2/ui/label";
import { FieldError } from "@/components/v2/ui/field-error";
import { Collapsible } from "@/components/v2/ui/collapsible";
import { CityCombobox } from "./CityCombobox";
import {
  fullNameSchema,
  phoneSchema,
  addressSchema,
  citySchema,
  postalCodeSchema,
  ADDRESS_ERROR_MESSAGE,
} from "@/lib/v2/shippingRules";
import type { CartItem, PaymentMethodType } from "@/types/v2";

// Dynamic-import payment dialogs for performance
const JazzCashModal = dynamic(() => import("./JazzCashModal"), { ssr: false });
const PaymentSuccessDialog = dynamic(() => import("./PaymentSuccessDialog"), { ssr: false });
const PaymentFailedDialog = dynamic(() => import("./PaymentFailedDialog"), { ssr: false });

// ── Validation Schema ───────────────────────────────────────────────
const checkoutSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  contactPhone: phoneSchema("Contact phone"),

  fullName: fullNameSchema,
  shippingPhone: phoneSchema("Recipient phone"),
  addressLine: addressSchema,
  city: citySchema,
  postalCode: postalCodeSchema,

  deliveryMethod: z.enum(["standard", "express", "pickup"], {
    message: "Please select a delivery method",
  }),

  paymentMethod: z.enum(["card", "jazzcash", "cashondelivery"], {
    message: "Please select a payment method",
  }),

  cardNumber: z.string().optional(),
  cardExpiry: z.string().optional(),
  cardCvc: z.string().optional(),
  cardName: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.paymentMethod === "card") {
    const rawDigits = (data.cardNumber || "").replace(/\D/g, "");
    if (!rawDigits || rawDigits.length < 15 || rawDigits.length > 19) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardNumber"],
        message: "Enter a valid 15-16 digit card number",
      });
    }

    if (!data.cardExpiry || !/^\d{2}\/\d{2}$/.test(data.cardExpiry)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardExpiry"],
        message: "Enter expiry as MM/YY",
      });
    } else {
      const [mStr] = data.cardExpiry.split("/");
      const month = parseInt(mStr, 10);
      if (month < 1 || month > 12) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardExpiry"],
          message: "Month must be between 01 and 12",
        });
      }
    }

    const rawCvc = (data.cardCvc || "").trim();
    if (!rawCvc || rawCvc.length < 3 || rawCvc.length > 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardCvc"],
        message: "Enter a 3 or 4-digit security code (CVC)",
      });
    }

    if (!data.cardName || data.cardName.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardName"],
        message: "Enter the full name printed on your card",
      });
    }
  }
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

// ── Memoized Order Item Summary Row ──────────────────────────────────
const SummaryItemRow = React.memo(function SummaryItemRow({ item }: { item: CartItem }) {
  return (
    <div className="py-3 flex items-center gap-3.5 border-b border-[#E2DBD0]/60 last:border-b-0">
      <div className="relative w-14 h-16 bg-[var(--image-bg,#EBE5DC)] rounded-[2px] overflow-hidden flex-shrink-0 border border-[#E2DBD0]">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="4rem"
            className="object-cover mix-blend-multiply"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[0.6875rem] text-[#55504A]">
            VELVRA
          </div>
        )}
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#0A0A0A] text-white text-[0.6875rem] font-bold rounded-full flex items-center justify-center">
          {item.quantity}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-[0.875rem] font-medium text-[#0A0A0A] truncate">{item.name}</p>
        <p className="text-[0.75rem] text-[#55504A] uppercase tracking-wider">
          {item.size} / {item.colorName || item.color}
        </p>
      </div>

      <div className="text-right">
        <p className="text-[0.875rem] font-semibold text-[#0A0A0A]">
          {formatPrice(item.price * item.quantity)}
        </p>
      </div>
    </div>
  );
});

export function CheckoutView() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const isSubmittingRef = useRef(false);

  // Notice if server prices changed
  const [priceNotice, setPriceNotice] = useState<string | null>(null);
  const [serverOverrideSubtotal, setServerOverrideSubtotal] = useState<number | null>(null);

  // Dialog states
  const [jazzCashOpen, setJazzCashOpen] = useState(false);
  const [successDialog, setSuccessDialog] = useState<{
    isOpen: boolean;
    orderNumber: string;
    paymentMethod: PaymentMethodType;
    items?: CartItem[];
  }>({
    isOpen: false,
    orderNumber: "",
    paymentMethod: "cashondelivery",
    items: [],
  });
  const [failedDialog, setFailedDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    detail?: string;
  }>({
    isOpen: false,
    title: "Payment Failed",
    message: "",
  });

  // Stores
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const user = useAuthStore((state) => state.user);
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const setOrderSummary = useOrderSummaryStore((state) => state.setSummary);

  // Cached form values for deferred payment steps (like JazzCash)
  const pendingFormValuesRef = useRef<CheckoutFormValues | null>(null);

  const localSubtotal = useMemo(
    () => items.reduce((sum, it) => sum + it.price * it.quantity, 0),
    [items]
  );
  const subtotal = serverOverrideSubtotal !== null ? serverOverrideSubtotal : localSubtotal;
  const gst = subtotal * 0.17;
  const total = subtotal + gst;

  // React Hook Form
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: "",
      contactPhone: "",
      fullName: "",
      shippingPhone: "",
      addressLine: "",
      city: "",
      postalCode: "",
      deliveryMethod: "standard",
      paymentMethod: "cashondelivery",
      cardNumber: "",
      cardExpiry: "",
      cardCvc: "",
      cardName: "",
    },
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const selectedPaymentMethod = watch("paymentMethod");
  const selectedDeliveryMethod = watch("deliveryMethod");

  useEffect(() => {
    setMounted(true);
    checkAuth();
  }, [checkAuth]);

  // Prefill authenticated user info
  useEffect(() => {
    if (user) {
      if (user.email) setValue("email", user.email);
      if (user.name) {
        setValue("fullName", user.name);
        setValue("cardName", user.name);
      }
    }
  }, [user, setValue]);

  // Sync server cart with local items
  const syncServerCart = async (localItems: CartItem[]) => {
    const serverCart = await cartApi.getCart();
    const existingPids = Array.from(new Set(serverCart.cartItems.map((it) => it.product_id)));

    for (const pid of existingPids) {
      try {
        await cartApi.removeItem(pid);
      } catch (err) {
        console.warn("Could not clear server cart item", pid, err);
      }
    }

    for (const item of localItems) {
      await cartApi.addItem(item.productId, item.quantity, item.size, item.color);
    }

    const updatedServerCart = await cartApi.getCart();
    const serverSubtotalNum = Number(updatedServerCart.total) || 0;
    return serverSubtotalNum;
  };

  // Shared order placement execution
  const executeOrderCreation = async (data: CheckoutFormValues, paymentMethodToUse: PaymentMethodType) => {
    try {
      const shippingPayload = {
        contactPhone: data.contactPhone,
        name: data.fullName,
        phone: data.shippingPhone || data.contactPhone,
        address: data.addressLine,
        city: data.city,
        postalCode: data.postalCode || undefined,
      };

      const res = await ordersApi.placeOrder({
        paymentMethod: paymentMethodToUse,
        shipping: shippingPayload,
        deliveryMethod: data.deliveryMethod,
        items: items.map((it) => ({
          product_id: it.productId,
          name: it.name,
          price: it.price,
          quantity: it.quantity,
          size: it.size,
          color: it.color,
        })),
      });

      const dateStr = new Date().toISOString();
      const confirmedOrderNumber = res.orderNumber || `VLV-${Date.now()}`;

      // Save complete order summary into store & sessionStorage for the success page
      setOrderSummary({
        orderId: res.orderId,
        orderNumber: confirmedOrderNumber,
        items: [...items],
        subtotal: subtotal,
        tax: gst,
        total: total,
        paymentMethod: paymentMethodToUse,
        deliveryMethod: data.deliveryMethod,
        address: {
          fullName: data.fullName,
          phone: data.shippingPhone || data.contactPhone,
          street: data.addressLine,
          city: data.city,
          postalCode: data.postalCode || undefined,
          email: data.email,
        },
        createdAt: dateStr,
      });

      setIsProcessing(false);
      isSubmittingRef.current = false;

      // Show success dialog
      setSuccessDialog({
        isOpen: true,
        orderNumber: confirmedOrderNumber,
        paymentMethod: paymentMethodToUse,
        items: [...items],
      });
    } catch (err) {
      setIsProcessing(false);
      isSubmittingRef.current = false;
      const errorMsg = err instanceof Error ? err.message : "Failed to place order";
      setFailedDialog({
        isOpen: true,
        title: paymentMethodToUse === "cashondelivery" ? "Order Failed" : "Payment Failed",
        message: paymentMethodToUse === "cashondelivery"
          ? "We could not record your order at this time."
          : "Your payment transaction could not be completed.",
        detail: errorMsg,
      });
    }
  };

  // Form submit handler
  const onSubmit = async (data: CheckoutFormValues) => {
    if (isSubmittingRef.current || isProcessing) return;
    if (items.length === 0) return;

    isSubmittingRef.current = true;
    setIsProcessing(true);
    setPriceNotice(null);
    pendingFormValuesRef.current = data;

    // 1. Sync server cart before payment
    try {
      const serverSub = await syncServerCart(items);
      if (Math.abs(serverSub - localSubtotal) > 0.01) {
        setServerOverrideSubtotal(serverSub);
        setPriceNotice("Prices were updated from our catalog. Please review the updated order total and click Place Order to confirm.");
        setIsProcessing(false);
        isSubmittingRef.current = false;
        return;
      }
    } catch (err) {
      console.error("Cart sync error", err);
      // Fallback: proceed if sync fails temporarily
    }

    const pm = data.paymentMethod;

    // COD: direct order creation
    if (pm === "cashondelivery") {
      await executeOrderCreation(data, "cashondelivery");
      return;
    }

    // Card: simulated authorization
    if (pm === "card") {
      const rawCard = (data.cardNumber || "").replace(/\D/g, "");
      const isDeclined = rawCard.endsWith("0002") || rawCard === "4000000000000002";

      // Simulated network delay
      await new Promise((r) => setTimeout(r, 1000));

      if (isDeclined) {
        setIsProcessing(false);
        isSubmittingRef.current = false;
        setFailedDialog({
          isOpen: true,
          title: "Payment Declined",
          message: "Your card was declined by the issuer.",
          detail: "Test card ending in 0002 simulates a card decline. Please try a different card number or another payment method.",
        });
        return;
      }

      await executeOrderCreation(data, "card");
      return;
    }

    // JazzCash: open dialog step
    if (pm === "jazzcash") {
      setIsProcessing(false);
      isSubmittingRef.current = false;
      setJazzCashOpen(true);
      return;
    }
  };

  // On form validation error, scroll & focus first error
  const onError = (formErrors: Record<string, unknown>) => {
    const firstKey = Object.keys(formErrors)[0];
    if (firstKey) {
      const el = document.querySelector(`[name="${firstKey}"], #${firstKey}`) as HTMLElement | null;
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus();
      }
    }
  };

  // JazzCash dialog callbacks
  const handleJazzCashSuccess = async () => {
    setJazzCashOpen(false);
    if (!pendingFormValuesRef.current) return;
    setIsProcessing(true);
    isSubmittingRef.current = true;
    await executeOrderCreation(pendingFormValuesRef.current, "jazzcash");
  };

  const handleJazzCashFailure = (reason: string) => {
    setJazzCashOpen(false);
    setIsProcessing(false);
    isSubmittingRef.current = false;
    setFailedDialog({
      isOpen: true,
      title: "JazzCash Payment Failed",
      message: "We could not verify your JazzCash wallet transaction.",
      detail: reason,
    });
  };

  // Close success dialog and redirect
  const handleSuccessClose = () => {
    const orderNum = successDialog.orderNumber;
    setSuccessDialog((prev) => ({ ...prev, isOpen: false }));
    // Clear local cart now
    clearCart();
    router.push(`/v2/order-success?order=${orderNum}`);
  };

  const handleSuccessContinueShopping = () => {
    setSuccessDialog((prev) => ({ ...prev, isOpen: false }));
    // Clear local cart as well
    clearCart();
    router.push("/v2/shop");
  };

  if (!mounted) {
    return (
      <div className="animate-pulse space-y-8 py-12">
        <div className="h-8 bg-[#EBE5DC] w-48 rounded-[2px]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 h-96 bg-[#EBE5DC] rounded-[2px]" />
          <div className="lg:col-span-5 h-80 bg-[#EBE5DC] rounded-[2px]" />
        </div>
      </div>
    );
  }

  // Empty cart state
  if (items.length === 0) {
    return (
      <div className="py-20 md:py-28 text-center max-w-md mx-auto space-y-6">
        <div className="w-20 h-20 mx-auto rounded-full border border-[#E2DBD0] bg-[#EBE5DC]/50 flex items-center justify-center">
          <ShoppingBag className="w-9 h-9 text-[#55504A]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl md:text-2xl font-light tracking-[0.125rem] uppercase text-[#0A0A0A]">
            Your shopping bag is empty
          </h2>
          <p className="text-[0.9375rem] text-[#55504A] leading-relaxed">
            You must add items to your shopping bag before proceeding to checkout.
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

  return (
    <div className="space-y-8">
      {/* Mobile Collapsible Order Summary */}
      <div className="lg:hidden border border-[#E2DBD0] bg-[#F5F0E8] rounded-[2px] overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen(!mobileSummaryOpen)}
          aria-expanded={mobileSummaryOpen}
          aria-controls="mobile-summary-panel"
          className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between text-left focus-visible:outline-none focus-visible:border-[#141414] focus-visible:shadow-[0_0_0_3px_rgba(20,20,20,0.10)]"
        >
          <div className="flex items-center gap-2 text-[0.875rem] font-medium text-[#0A0A0A]">
            <ShoppingBag className="w-4 h-4 text-[#55504A]" />
            <span>{mobileSummaryOpen ? "Hide order summary" : "Show order summary"}</span>
            <ChevronDown
              className={`w-4 h-4 text-[#55504A] transition-transform duration-200 ${
                mobileSummaryOpen ? "rotate-180" : ""
              }`}
            />
          </div>
          <span className="font-semibold text-[0.9375rem] text-[#0A0A0A]">{formatPrice(total)}</span>
        </button>

        <Collapsible open={mobileSummaryOpen} id="mobile-summary-panel">
          <div className="px-4 pb-4 pt-2 border-t border-[#E2DBD0] space-y-4">
            <div className="divide-y divide-[#E2DBD0]/60 max-h-60 overflow-y-auto pr-1">
              {items.map((it) => (
                <SummaryItemRow key={it.key} item={it} />
              ))}
            </div>

            <div className="space-y-2 text-[0.875rem] pt-2 border-t border-[#E2DBD0]">
              <div className="flex justify-between text-[#55504A]">
                <span>Subtotal</span>
                <span className="text-[#0A0A0A] font-medium">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#55504A]">
                <span>GST (17%)</span>
                <span className="text-[#0A0A0A] font-medium">{formatPrice(gst)}</span>
              </div>
              <div className="flex justify-between text-[#55504A]">
                <span>Delivery</span>
                <span className="text-[#2E6930] font-medium">Free</span>
              </div>
              <div className="flex justify-between text-[#0A0A0A] font-semibold text-[1rem] pt-2 border-t border-[#E2DBD0]">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </Collapsible>
      </div>

      {/* Price Update Notice */}
      {priceNotice && (
        <div role="alert" className="p-4 bg-[#8A6D1F]/10 border border-[#8A6D1F]/30 rounded-[2px] flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#8A6D1F] flex-shrink-0 mt-0.5" />
          <p className="text-[0.875rem] text-[#0A0A0A] leading-relaxed font-medium">
            {priceNotice}
          </p>
        </div>
      )}

      {/* Main Two-Column Layout */}
      <form onSubmit={handleSubmit(onSubmit, onError)} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Numbered Sections (~60%) */}
        <div className="lg:col-span-7 space-y-10">
          {/* SECTION 1: CONTACT */}
          <section aria-labelledby="section-contact-heading" className="space-y-5 pb-8 border-b border-[#E2DBD0]">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#0A0A0A] text-white text-[0.8125rem] font-semibold flex items-center justify-center">
                1
              </span>
              <h2 id="section-contact-heading" className="text-[1.0625rem] uppercase tracking-[0.125rem] font-semibold text-[#0A0A0A]">
                Contact Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                  Email Address <span className="text-[#55504A] font-normal normal-case">(Account)</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  readOnly
                  aria-readonly="true"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "checkout-email-error" : undefined}
                  className="bg-[#EBE5DC]/40 border-[#E2DBD0] text-[#55504A] cursor-not-allowed"
                  autoComplete="email"
                />
                <FieldError id="checkout-email-error" message={errors.email?.message} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contactPhone" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                  Mobile Phone *
                </Label>
                <Input
                  id="contactPhone"
                  type="tel"
                  placeholder="03001234567"
                  {...register("contactPhone")}
                  aria-invalid={Boolean(errors.contactPhone)}
                  aria-describedby={errors.contactPhone ? "checkout-contactPhone-error" : undefined}
                  autoComplete="tel"
                />
                <FieldError id="checkout-contactPhone-error" message={errors.contactPhone?.message} />
              </div>
            </div>
          </section>

          {/* SECTION 2: DELIVERY ADDRESS */}
          <section aria-labelledby="section-delivery-heading" className="space-y-5 pb-8 border-b border-[#E2DBD0]">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-[#0A0A0A] text-white text-[0.8125rem] font-semibold flex items-center justify-center">
                  2
                </span>
                <h2 id="section-delivery-heading" className="text-[1.0625rem] uppercase tracking-[0.125rem] font-semibold text-[#0A0A0A]">
                  Delivery Address
                </h2>
              </div>
              <p className="text-[0.8125rem] text-[#55504A] pl-10">
                We currently deliver within Pakistan.
              </p>
            </div>

            {/* Fixed/hidden country PK for autocomplete */}
            <input type="hidden" name="country" autoComplete="country" value="PK" />

            <div className="space-y-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                    Full Name *
                  </Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Recipient's name"
                    {...register("fullName")}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? "checkout-fullName-error" : undefined}
                    autoComplete="name"
                  />
                  <FieldError id="checkout-fullName-error" message={errors.fullName?.message} />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="shippingPhone" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                    Recipient Phone *
                  </Label>
                  <Input
                    id="shippingPhone"
                    type="tel"
                    placeholder="03001234567"
                    {...register("shippingPhone")}
                    aria-invalid={Boolean(errors.shippingPhone)}
                    aria-describedby={errors.shippingPhone ? "checkout-shippingPhone-error" : undefined}
                    autoComplete="tel"
                  />
                  <FieldError id="checkout-shippingPhone-error" message={errors.shippingPhone?.message} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="addressLine" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                  Street Address & House / Flat # *
                </Label>
                <Input
                  id="addressLine"
                  type="text"
                  placeholder="Street address, apartment, suite, etc."
                  {...register("addressLine")}
                  aria-invalid={Boolean(errors.addressLine)}
                  aria-describedby={errors.addressLine ? "checkout-addressLine-error" : undefined}
                  autoComplete="street-address"
                />
                <p className="text-[0.75rem] text-[#55504A]">
                  Please enter a complete address, for example House 12, Street 5, Gulshan-e-Iqbal
                </p>
                <FieldError id="checkout-addressLine-error" message={errors.addressLine?.message} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="city" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                    City *
                  </Label>
                  <Controller
                    name="city"
                    control={control}
                    render={({ field, fieldState }) => (
                      <CityCombobox
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        error={fieldState.error?.message}
                      />
                    )}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="postalCode" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                    Postal Code <span className="text-[#55504A] font-normal normal-case">(Optional)</span>
                  </Label>
                  <Controller
                    name="postalCode"
                    control={control}
                    render={({ field }) => (
                      <Input
                        id="postalCode"
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        placeholder="e.g. 54000"
                        value={field.value || ""}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "").slice(0, 5);
                          field.onChange(digits);
                        }}
                        onBlur={field.onBlur}
                        aria-invalid={Boolean(errors.postalCode)}
                        aria-describedby={errors.postalCode ? "checkout-postalCode-error" : undefined}
                        autoComplete="postal-code"
                      />
                    )}
                  />
                  <FieldError id="checkout-postalCode-error" message={errors.postalCode?.message} />
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: DELIVERY METHOD */}
          <section aria-labelledby="section-method-heading" className="space-y-5 pb-8 border-b border-[#E2DBD0]">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#0A0A0A] text-white text-[0.8125rem] font-semibold flex items-center justify-center">
                3
              </span>
              <h2 id="section-method-heading" className="text-[1.0625rem] uppercase tracking-[0.125rem] font-semibold text-[#0A0A0A]">
                Delivery Method
              </h2>
            </div>

            <div className="space-y-3 pt-1" role="radiogroup" aria-labelledby="section-method-heading">
              {/* Standard Option */}
              <label
                className={`flex items-center justify-between p-4 rounded-[2px] border cursor-pointer transition-colors ${
                  selectedDeliveryMethod === "standard"
                    ? "border-[#141414] bg-white"
                    : "border-[#E2DBD0] bg-[#F5F0E8]/50 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative flex items-center justify-center shrink-0">
                    <input
                      type="radio"
                      value="standard"
                      {...register("deliveryMethod")}
                      className="sr-only peer"
                    />
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full border border-[#141414] flex items-center justify-center shrink-0 bg-white transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-[#141414] peer-focus-visible:outline-offset-2"
                    >
                      {selectedDeliveryMethod === "standard" && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#141414]" />
                      )}
                    </span>
                  </div>
                  <div>
                    <p className="text-[0.875rem] font-semibold text-[#0A0A0A] flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#55504A]" />
                      <span>Standard Delivery</span>
                    </p>
                    <p className="text-[0.8125rem] text-[#55504A]">Delivered in 3 to 5 business days</p>
                  </div>
                </div>
                <span className="text-[0.875rem] font-semibold text-[#2E6930]">Free</span>
              </label>

              {/* Express Option */}
              <label
                className={`flex items-center justify-between p-4 rounded-[2px] border cursor-pointer transition-colors ${
                  selectedDeliveryMethod === "express"
                    ? "border-[#141414] bg-white"
                    : "border-[#E2DBD0] bg-[#F5F0E8]/50 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative flex items-center justify-center shrink-0">
                    <input
                      type="radio"
                      value="express"
                      {...register("deliveryMethod")}
                      className="sr-only peer"
                    />
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full border border-[#141414] flex items-center justify-center shrink-0 bg-white transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-[#141414] peer-focus-visible:outline-offset-2"
                    >
                      {selectedDeliveryMethod === "express" && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#141414]" />
                      )}
                    </span>
                  </div>
                  <div>
                    <p className="text-[0.875rem] font-semibold text-[#0A0A0A] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#55504A]" />
                      <span>Express Courier Delivery</span>
                    </p>
                    <p className="text-[0.8125rem] text-[#55504A]">Priority dispatched in 1 to 2 business days</p>
                  </div>
                </div>
                <span className="text-[0.875rem] font-semibold text-[#2E6930]">Free</span>
              </label>

              {/* Pickup Option */}
              <label
                className={`flex items-center justify-between p-4 rounded-[2px] border cursor-pointer transition-colors ${
                  selectedDeliveryMethod === "pickup"
                    ? "border-[#141414] bg-white"
                    : "border-[#E2DBD0] bg-[#F5F0E8]/50 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative flex items-center justify-center shrink-0">
                    <input
                      type="radio"
                      value="pickup"
                      {...register("deliveryMethod")}
                      className="sr-only peer"
                    />
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full border border-[#141414] flex items-center justify-center shrink-0 bg-white transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-[#141414] peer-focus-visible:outline-offset-2"
                    >
                      {selectedDeliveryMethod === "pickup" && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#141414]" />
                      )}
                    </span>
                  </div>
                  <div>
                    <p className="text-[0.875rem] font-semibold text-[#0A0A0A] flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#55504A]" />
                      <span>Atelier Boutique Pickup</span>
                    </p>
                    <p className="text-[0.8125rem] text-[#55504A]">Collect from our flagship boutique</p>
                  </div>
                </div>
                <span className="text-[0.875rem] font-semibold text-[#2E6930]">Free</span>
              </label>

              <FieldError id="checkout-deliveryMethod-error" message={errors.deliveryMethod?.message} />
            </div>
          </section>

          {/* SECTION 4: PAYMENT METHOD */}
          <section aria-labelledby="section-payment-heading" className="space-y-5 pb-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#0A0A0A] text-white text-[0.8125rem] font-semibold flex items-center justify-center">
                4
              </span>
              <h2 id="section-payment-heading" className="text-[1.0625rem] uppercase tracking-[0.125rem] font-semibold text-[#0A0A0A]">
                Payment Method
              </h2>
            </div>

            <div className="space-y-4 pt-1" role="radiogroup" aria-labelledby="section-payment-heading">
              {/* Radio 1: Card */}
              <div
                className={`rounded-[2px] border transition-colors ${
                  selectedPaymentMethod === "card"
                    ? "border-[#141414] bg-white"
                    : "border-[#E2DBD0] bg-[#F5F0E8]/50 hover:bg-white"
                }`}
              >
                <label className="flex items-center justify-between p-4 cursor-pointer">
                  <div className="flex items-center gap-3.5">
                    <div className="relative flex items-center justify-center shrink-0">
                      <input
                        type="radio"
                        value="card"
                        {...register("paymentMethod")}
                        className="sr-only peer"
                      />
                      <span
                        aria-hidden="true"
                        className="w-5 h-5 rounded-full border border-[#141414] flex items-center justify-center shrink-0 bg-white transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-[#141414] peer-focus-visible:outline-offset-2"
                      >
                        {selectedPaymentMethod === "card" && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#141414]" />
                        )}
                      </span>
                    </div>
                    <div>
                      <p className="text-[0.875rem] font-semibold text-[#0A0A0A] flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#55504A]" />
                        <span>Credit or Debit Card (Test Mode)</span>
                      </p>
                      <p className="text-[0.8125rem] text-[#55504A]">Visa, Mastercard, PayPak, American Express</p>
                    </div>
                  </div>
                </label>

                {selectedPaymentMethod === "card" && (
                  <div className="px-4 pb-5 pt-2 border-t border-[#E2DBD0] space-y-4 bg-[#F5F0E8]/30">
                    <p className="text-[0.75rem] text-[#55504A] bg-[#EBE5DC]/70 p-2.5 rounded-[2px] border border-[#E2DBD0]">
                      💡 <strong>Test card:</strong> <span className="font-mono font-semibold">4242 4242 4242 4242</span>. A card ending in <span className="font-mono font-semibold">0002</span> is declined.
                    </p>

                    <div className="space-y-1.5">
                      <Label htmlFor="cardNumber" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                        Card Number *
                      </Label>
                      <Controller
                        name="cardNumber"
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="cardNumber"
                            type="text"
                            placeholder="4242 4242 4242 4242"
                            value={field.value || ""}
                            onChange={(e) => {
                              const v = e.target.value.replace(/\D/g, "").slice(0, 19);
                              const formatted = v.replace(/(\d{4})(?=\d)/g, "$1 ");
                              field.onChange(formatted);
                            }}
                            aria-invalid={Boolean(errors.cardNumber)}
                            aria-describedby={errors.cardNumber ? "checkout-cardNumber-error" : undefined}
                            className="bg-white font-mono"
                            autoComplete="cc-number"
                          />
                        )}
                      />
                      <FieldError id="checkout-cardNumber-error" message={errors.cardNumber?.message} />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="cardExpiry" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                          Expiry (MM/YY) *
                        </Label>
                        <Controller
                          name="cardExpiry"
                          control={control}
                          render={({ field }) => (
                            <Input
                              id="cardExpiry"
                              type="text"
                              placeholder="12/28"
                              maxLength={5}
                              value={field.value || ""}
                              onChange={(e) => {
                                const v = e.target.value.replace(/\D/g, "").slice(0, 4);
                                const formatted = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
                                field.onChange(formatted);
                              }}
                              aria-invalid={Boolean(errors.cardExpiry)}
                              aria-describedby={errors.cardExpiry ? "checkout-cardExpiry-error" : undefined}
                              className="bg-white font-mono text-center"
                              autoComplete="cc-exp"
                            />
                          )}
                        />
                        <FieldError id="checkout-cardExpiry-error" message={errors.cardExpiry?.message} />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="cardCvc" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                          Security Code (CVC) *
                        </Label>
                        <Controller
                          name="cardCvc"
                          control={control}
                          render={({ field }) => (
                            <Input
                              id="cardCvc"
                              type="password"
                              placeholder="123"
                              maxLength={4}
                              value={field.value || ""}
                              onChange={(e) => {
                                const v = e.target.value.replace(/\D/g, "").slice(0, 4);
                                field.onChange(v);
                              }}
                              aria-invalid={Boolean(errors.cardCvc)}
                              aria-describedby={errors.cardCvc ? "checkout-cardCvc-error" : undefined}
                              className="bg-white font-mono text-center"
                              autoComplete="cc-csc"
                            />
                          )}
                        />
                        <FieldError id="checkout-cardCvc-error" message={errors.cardCvc?.message} />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="cardName" className="text-[0.8125rem] uppercase tracking-wider text-[#0A0A0A]">
                        Name on Card *
                      </Label>
                      <Input
                        id="cardName"
                        type="text"
                        placeholder="Full Name as printed on card"
                        {...register("cardName")}
                        aria-invalid={Boolean(errors.cardName)}
                        aria-describedby={errors.cardName ? "checkout-cardName-error" : undefined}
                        className="bg-white"
                        autoComplete="cc-name"
                      />
                      <FieldError id="checkout-cardName-error" message={errors.cardName?.message} />
                    </div>
                  </div>
                )}
              </div>

              {/* Radio 2: JazzCash */}
              <div
                className={`rounded-[2px] border transition-colors ${
                  selectedPaymentMethod === "jazzcash"
                    ? "border-[#141414] bg-white"
                    : "border-[#E2DBD0] bg-[#F5F0E8]/50 hover:bg-white"
                }`}
              >
                <label className="flex items-center justify-between p-4 cursor-pointer">
                  <div className="flex items-center gap-3.5">
                    <div className="relative flex items-center justify-center shrink-0">
                      <input
                        type="radio"
                        value="jazzcash"
                        {...register("paymentMethod")}
                        className="sr-only peer"
                      />
                      <span
                        aria-hidden="true"
                        className="w-5 h-5 rounded-full border border-[#141414] flex items-center justify-center shrink-0 bg-white transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-[#141414] peer-focus-visible:outline-offset-2"
                      >
                        {selectedPaymentMethod === "jazzcash" && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#141414]" />
                        )}
                      </span>
                    </div>
                    <div>
                      <p className="text-[0.875rem] font-semibold text-[#0A0A0A]">
                        JazzCash Mobile Wallet
                      </p>
                      <p className="text-[0.8125rem] text-[#55504A]">Fast biometric and OTP authorization</p>
                    </div>
                  </div>
                </label>

                {selectedPaymentMethod === "jazzcash" && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#E2DBD0] text-[0.8125rem] text-[#55504A]">
                    You will enter your 03XXXXXXXXX mobile number and 6-digit OTP code in the next dialog step.
                  </div>
                )}
              </div>

              {/* Radio 3: COD */}
              <div
                className={`rounded-[2px] border transition-colors ${
                  selectedPaymentMethod === "cashondelivery"
                    ? "border-[#141414] bg-white"
                    : "border-[#E2DBD0] bg-[#F5F0E8]/50 hover:bg-white"
                }`}
              >
                <label className="flex items-center justify-between p-4 cursor-pointer">
                  <div className="flex items-center gap-3.5">
                    <div className="relative flex items-center justify-center shrink-0">
                      <input
                        type="radio"
                        value="cashondelivery"
                        {...register("paymentMethod")}
                        className="sr-only peer"
                      />
                      <span
                        aria-hidden="true"
                        className="w-5 h-5 rounded-full border border-[#141414] flex items-center justify-center shrink-0 bg-white transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-[#141414] peer-focus-visible:outline-offset-2"
                      >
                        {selectedPaymentMethod === "cashondelivery" && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#141414]" />
                        )}
                      </span>
                    </div>
                    <div>
                      <p className="text-[0.875rem] font-semibold text-[#0A0A0A]">
                        Cash on Delivery (COD)
                      </p>
                      <p className="text-[0.8125rem] text-[#55504A]">Pay with cash upon receipt of package</p>
                    </div>
                  </div>
                </label>

                {selectedPaymentMethod === "cashondelivery" && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#E2DBD0] text-[0.8125rem] text-[#55504A]">
                    Payment is collected in cash by the courier upon delivery of your order.
                  </div>
                )}
              </div>

              <FieldError id="checkout-paymentMethod-error" message={errors.paymentMethod?.message} />
            </div>
          </section>

          {/* Place Order Button (Desktop & Mobile) */}
          <div className="pt-4">
            <Button
              type="submit"
              variant="luxury"
              disabled={isProcessing}
              className="w-full min-h-[50px] text-[0.9375rem] tracking-[0.125rem] uppercase font-semibold flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing Order...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Place Order • {formatPrice(total)}</span>
                </>
              )}
            </Button>
            <p className="text-[0.75rem] text-[#55504A] text-center mt-2.5">
              By placing your order, you agree to VELVRA&apos;s Bespoke Terms &amp; Conditions.
            </p>
          </div>
        </div>

        {/* Right Column: Sticky Order Summary (~40%) */}
        <aside
          aria-label="Order summary"
          className="hidden lg:block lg:col-span-5 bg-[#F5F0E8] border border-[#E2DBD0] rounded-[2px] p-6 md:p-8 space-y-6 sticky top-28"
        >
          <div className="flex items-center justify-between border-b border-[#E2DBD0] pb-4">
            <h2 className="text-[1.0625rem] font-semibold uppercase tracking-[0.125rem] text-[#0A0A0A]">
              Order Summary
            </h2>
            <span className="text-[0.8125rem] text-[#55504A] uppercase tracking-wider font-medium">
              {items.length} {items.length === 1 ? "Item" : "Items"}
            </span>
          </div>

          {/* Items list */}
          <div className="divide-y divide-[#E2DBD0]/60 max-h-72 overflow-y-auto pr-1">
            {items.map((it) => (
              <SummaryItemRow key={it.key} item={it} />
            ))}
          </div>

          {/* Totals */}
          <div className="space-y-3 text-[0.875rem] border-t border-[#E2DBD0] pt-4">
            <div className="flex justify-between text-[#55504A]">
              <span>Subtotal</span>
              <span className="text-[#0A0A0A] font-medium">{formatPrice(subtotal)}</span>
            </div>

            <div className="flex justify-between text-[#55504A]">
              <span>GST (17%)</span>
              <span className="text-[#0A0A0A] font-medium">{formatPrice(gst)}</span>
            </div>

            <div className="flex justify-between text-[#55504A]">
              <span>Delivery</span>
              <span className="text-[#2E6930] font-medium">Free</span>
            </div>

            <div className="flex justify-between text-[#0A0A0A] font-semibold text-[1.125rem] pt-3 border-t border-[#E2DBD0]">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <div className="p-3 bg-white/70 border border-[#E2DBD0] rounded-[2px] space-y-1 text-[0.75rem] text-[#55504A]">
            <p className="flex items-center gap-1.5 font-medium text-[#0A0A0A]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2E6930]" />
              Complimentary nationwide shipping included
            </p>
            <p>14-day bespoke exchange and returns privilege.</p>
          </div>
        </aside>
      </form>

      {/* JazzCash Modal */}
      {jazzCashOpen && (
        <JazzCashModal
          isOpen={jazzCashOpen}
          total={total}
          onSuccess={handleJazzCashSuccess}
          onFailure={handleJazzCashFailure}
          onClose={() => setJazzCashOpen(false)}
        />
      )}

      {/* Payment Success Dialog */}
      {successDialog.isOpen && (
        <PaymentSuccessDialog
          isOpen={successDialog.isOpen}
          orderNumber={successDialog.orderNumber}
          paymentMethod={successDialog.paymentMethod}
          total={total}
          deliveryMethod={getValues("deliveryMethod")}
          items={successDialog.items || items}
          onContinue={handleSuccessClose}
          onContinueShopping={handleSuccessContinueShopping}
        />
      )}

      {/* Payment Failed Dialog */}
      {failedDialog.isOpen && (
        <PaymentFailedDialog
          isOpen={failedDialog.isOpen}
          title={failedDialog.title}
          message={failedDialog.message}
          detail={failedDialog.detail}
          onTryAgain={() => setFailedDialog((prev) => ({ ...prev, isOpen: false }))}
        />
      )}
    </div>
  );
}
