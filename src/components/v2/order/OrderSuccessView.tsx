"use client";

import React, { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Package,
  Calendar,
  CreditCard,
  MapPin,
  Truck,
  ArrowRight,
  ShoppingBag,
  ExternalLink,
} from "lucide-react";
import { useOrderSummaryStore, type CompletedOrderSummary } from "@/store/v2/orderSummaryStore";
import { ordersApi } from "@/lib/v2/api";
import { formatPrice } from "@/lib/v2/utils";
import { Button } from "@/components/v2/ui/button";
import { Badge } from "@/components/v2/ui/badge";
import type { Order, OrderItem } from "@/types/v2";

interface OrderSuccessViewProps {
  orderNumber: string;
}

export function OrderSuccessView({ orderNumber }: OrderSuccessViewProps) {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [storedSummary, setStoredSummary] = useState<CompletedOrderSummary | null>(null);
  const [apiOrder, setApiOrder] = useState<Order | null>(null);

  useEffect(() => {
    setMounted(true);

    if (!orderNumber) {
      setLoading(false);
      return;
    }

    // Retrieve and immediately clear the short-lived summary from store/sessionStorage
    const summary = useOrderSummaryStore.getState().getAndClearSummary(orderNumber);
    if (summary) {
      setStoredSummary(summary);
    }

    // Load from backend
    async function fetchOrderDetails() {
      try {
        if (summary?.orderId) {
          const res = await ordersApi.getOrderById(summary.orderId);
          if (res?.order) {
            setApiOrder(res.order);
            setLoading(false);
            return;
          }
        }

        // On refresh or if summary was not present, try orderNumber directly
        try {
          const res = await ordersApi.getOrderById(orderNumber as any);
          if (res?.order) {
            setApiOrder(res.order);
            setLoading(false);
            return;
          }
        } catch {}

        // Fallback: look up user orders
        const allOrders = await ordersApi.getOrders();
        const found = allOrders.orders?.find((o) => o.order_number === orderNumber);
        if (found) {
          try {
            const res = await ordersApi.getOrderById(found.id);
            setApiOrder(res?.order || found);
          } catch {
            setApiOrder(found);
          }
        }
      } catch (err) {
        console.warn("Could not fetch order from backend", err);
      } finally {
        setLoading(false);
      }
    }

    fetchOrderDetails();
  }, [orderNumber]);

  const mergedData = useMemo(() => {
    if (!storedSummary && !apiOrder) return null;

    const finalOrderNumber = apiOrder?.order_number || storedSummary?.orderNumber || orderNumber;
    const dateToFormat = apiOrder?.created_at || storedSummary?.createdAt || new Date().toISOString();
    const formattedDate = new Intl.DateTimeFormat("en-PK", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(dateToFormat));

    const status = apiOrder?.status || (storedSummary?.paymentMethod === "cashondelivery" ? "pending" : "processing");

    const subtotal = apiOrder ? Number(apiOrder.total_price) : storedSummary?.subtotal || 0;
    const tax = apiOrder ? Number(apiOrder.tax) : storedSummary?.tax || 0;
    const finalTotal = apiOrder ? Number(apiOrder.final_total) : storedSummary?.total || 0;
    const paymentMethod = apiOrder?.payment_method || storedSummary?.paymentMethod || "cashondelivery";

    const items = (apiOrder?.items && apiOrder.items.length > 0) ? apiOrder.items : storedSummary?.items || [];

    // Database is source of truth for address and delivery method, fallback to session summary only when API fields are null
    const dbShipping = apiOrder?.shipping || (apiOrder?.shipping_address ? {
      contactPhone: apiOrder.contact_phone || null,
      name: apiOrder.shipping_name || null,
      phone: apiOrder.shipping_phone || null,
      address: apiOrder.shipping_address || null,
      city: apiOrder.shipping_city || null,
      postalCode: apiOrder.shipping_postal_code || null,
    } : null);

    const resolvedAddress = dbShipping ? {
      fullName: dbShipping.name || storedSummary?.address?.fullName || "",
      phone: dbShipping.phone || dbShipping.contactPhone || storedSummary?.address?.phone || "",
      street: dbShipping.address || storedSummary?.address?.street || "",
      city: dbShipping.city || storedSummary?.address?.city || "",
      postalCode: dbShipping.postalCode || storedSummary?.address?.postalCode || undefined,
      email: storedSummary?.address?.email || "",
    } : storedSummary?.address || null;

    const resolvedDeliveryMethod = apiOrder?.deliveryMethod || apiOrder?.delivery_method || storedSummary?.deliveryMethod || "standard";

    return {
      orderNumber: finalOrderNumber,
      formattedDate,
      status,
      subtotal,
      tax,
      finalTotal,
      paymentMethod,
      items,
      address: resolvedAddress,
      deliveryMethod: resolvedDeliveryMethod,
    };
  }, [storedSummary, apiOrder, orderNumber]);

  if (!mounted || loading) {
    return (
      <div className="animate-pulse space-y-8 py-16 max-w-3xl mx-auto">
        <div className="h-10 bg-[#EBE5DC] w-64 mx-auto rounded-[2px]" />
        <div className="h-32 bg-[#EBE5DC] w-full rounded-[2px]" />
        <div className="h-64 bg-[#EBE5DC] w-full rounded-[2px]" />
      </div>
    );
  }

  // Friendly Empty State when no order is found
  if (!mergedData) {
    return (
      <div className="py-20 md:py-28 text-center max-w-md mx-auto space-y-6">
        <div className="w-20 h-20 mx-auto rounded-full border border-[#E2DBD0] bg-[#EBE5DC]/50 flex items-center justify-center">
          <ShoppingBag className="w-9 h-9 text-[#55504A]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl md:text-2xl font-light tracking-[0.125rem] uppercase text-[#0A0A0A]">
            No Active Order Found
          </h2>
          <p className="text-[0.9375rem] text-[#55504A] leading-relaxed">
            The requested order confirmation is either unavailable or has already expired. You can view all your orders or continue shopping.
          </p>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row justify-center gap-4">
          <Link href="/v2/shop">
            <Button variant="luxury" className="w-full sm:w-auto px-8 min-h-[44px]">
              Continue Shopping
            </Button>
          </Link>
          <Link href="/v2/account/orders">
            <Button variant="outline" className="w-full sm:w-auto px-8 min-h-[44px]">
              View My Orders
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return <Badge variant="success">Delivered</Badge>;
      case "shipped":
        return <Badge variant="gold">Shipped</Badge>;
      case "processing":
        return <Badge variant="secondary">Processing</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      case "pending":
      default:
        return <Badge variant="outline">Order Placed</Badge>;
    }
  };

  const getPaymentLabel = (pm: string) => {
    if (pm === "card") return "Credit / Debit Card";
    if (pm === "jazzcash") return "JazzCash Mobile Wallet";
    return "Cash on Delivery";
  };

  const getDeliveryLabel = (dm: string) => {
    if (dm === "express") return "Express Courier (1-2 business days)";
    if (dm === "pickup") return "Atelier Boutique Pickup";
    return "Standard Delivery (3-5 business days)";
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Header Banner */}
      <div className="text-center space-y-4 border-b border-[#E2DBD0] pb-8">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#E2DBD0]/60 border border-[#2E6930]/30 flex items-center justify-center text-[#2E6930]">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="space-y-1">
          <span className="text-[0.75rem] md:text-[0.8125rem] uppercase tracking-[0.125rem] text-[#8A6D1F] font-semibold">
            Bespoke Confirmation
          </span>
          <h1 className="text-2xl md:text-4xl uppercase tracking-[0.1875rem] font-light text-[#0A0A0A]">
            Thank You For Your Order
          </h1>
        </div>
        <p className="text-[0.9375rem] text-[#55504A] max-w-xl mx-auto leading-relaxed">
          Your order has been recorded in our atelier ledger and will be packaged with utmost care. A digital receipt and delivery notice has been queued.
        </p>
      </div>

      {/* Meta Card: Order #, Date, Status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 min-[360px]:p-6 bg-[#F5F0E8] border border-[#E2DBD0] rounded-[2px]">
        <div className="space-y-1">
          <p className="text-[0.75rem] uppercase tracking-wider text-[#55504A] font-semibold">
            Order Reference
          </p>
          <p className="font-mono text-[1rem] md:text-[1.0625rem] font-bold text-[#0A0A0A] select-all">
            {mergedData.orderNumber}
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-[0.75rem] uppercase tracking-wider text-[#55504A] font-semibold flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>Date &amp; Time</span>
          </p>
          <p className="text-[0.9375rem] text-[#0A0A0A] font-medium">
            {mergedData.formattedDate}
          </p>
        </div>

        <div className="space-y-1 sm:text-right">
          <p className="text-[0.75rem] uppercase tracking-wider text-[#55504A] font-semibold">
            Status
          </p>
          <div>{getStatusBadge(mergedData.status)}</div>
        </div>
      </div>

      {/* Order Items */}
      <div className="border border-[#E2DBD0] rounded-[2px] p-4 sm:p-6 md:p-8 space-y-6 bg-white">
        <div className="border-b border-[#E2DBD0] pb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <div className="flex items-center gap-2 min-w-0">
            <Package className="w-5 h-5 text-[#55504A] shrink-0" aria-hidden="true" />
            <h2 className="text-[1.0625rem] font-semibold uppercase tracking-[0.125rem] text-[#0A0A0A]">
              Items ordered
            </h2>
          </div>
          <span className="font-sans text-[0.8125rem] sm:text-[0.875rem] text-[#55504A] font-normal tracking-normal lowercase shrink-0">
            {mergedData.items.length} {mergedData.items.length === 1 ? "item" : "items"}
          </span>
        </div>

        <div className="divide-y divide-[#E2DBD0]">
          {mergedData.items.map((item, idx) => {
            const itName = "name" in item ? item.name : "Product";
            const itImage = "image" in item ? item.image : "";
            const itSize = item.size;
            const itQty = item.quantity;
            const itPrice = Number(item.price);

            const isHex = (val?: string | null) =>
              Boolean(val && /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(val.trim()));

            const rawColor = ("color" in item && item.color) ? String(item.color) : "#141414";
            const rawColorName = ("colorName" in item && item.colorName) ? String(item.colorName) : "";

            const swatchBg = isHex(rawColor)
              ? rawColor
              : (isHex(rawColorName) ? rawColorName : rawColor || "#141414");

            const colorDisplayName = rawColorName && !isHex(rawColorName)
              ? rawColorName
              : (!isHex(rawColor) ? rawColor : "");

            const colorAriaLabel = colorDisplayName || (isHex(rawColor) ? rawColor : "Selected color");

            return (
              <div
                key={idx}
                className="py-4.5 grid grid-cols-[4.5rem_minmax(0,1fr)] sm:grid-cols-[4.5rem_minmax(0,1fr)_auto] gap-3 sm:gap-4 items-start sm:items-center"
              >
                {/* Column 1: Thumbnail (4.5rem wide, 4:5, soft --image-bg, 4px radius) */}
                <div className="relative w-[4.5rem] h-[5.625rem] aspect-[4/5] bg-[var(--image-bg,#EBE5DC)] rounded-[4px] overflow-hidden shrink-0 border border-[#E2DBD0]">
                  {itImage ? (
                    <Image
                      src={itImage}
                      alt={itName}
                      fill
                      sizes="4.5rem"
                      className="object-cover mix-blend-multiply"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[0.625rem] text-[#55504A] font-medium tracking-wider select-none">
                      VELVRA
                    </div>
                  )}
                </div>

                {/* Column 2: Content Column with min-width: 0 */}
                <div className="min-w-0 flex flex-col gap-1.5 sm:gap-1">
                  {/* 1) Product name wrapping up to 2 lines */}
                  <p className="font-sans line-clamp-2 [word-break:normal] [overflow-wrap:anywhere] text-[0.875rem] sm:text-[0.9375rem] font-medium text-[#0A0A0A] leading-snug">
                    {itName}
                  </p>

                  {/* 2) Details line that wraps */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-[#55504A]">
                    <span>Size: <span className="text-[#0A0A0A] font-medium">{itSize || "Standard"}</span></span>
                    <span className="inline-flex items-center gap-1.5" title={colorAriaLabel}>
                      <span>Color:</span>
                      <span
                        className="w-[0.875rem] h-[0.875rem] rounded-full border border-black/20 shrink-0 inline-block align-middle"
                        style={{ backgroundColor: swatchBg }}
                        aria-label={`Color: ${colorAriaLabel}`}
                        role="img"
                      />
                      {colorDisplayName ? (
                        <span className="text-[#0A0A0A] font-medium">{colorDisplayName}</span>
                      ) : null}
                    </span>
                    <span>Qty: <span className="text-[#0A0A0A] font-medium">{itQty}</span></span>
                  </div>

                  {/* 3) Price on its own line on mobile (< 40rem), right aligned */}
                  <div className="text-right sm:hidden pt-0.5">
                    <span className="text-[0.9375rem] font-semibold text-[#0A0A0A] tabular-nums whitespace-nowrap">
                      {formatPrice(itPrice * itQty)}
                    </span>
                    {itQty > 1 && (
                      <span className="block text-[0.6875rem] text-[#55504A] tabular-nums whitespace-nowrap">
                        {formatPrice(itPrice)} each
                      </span>
                    )}
                  </div>
                </div>

                {/* Column 3: Desktop Price on the right of the row (>= 40rem) */}
                <div className="hidden sm:block text-right shrink-0">
                  <div className="text-[0.9375rem] sm:text-[1rem] font-semibold text-[#0A0A0A] tabular-nums whitespace-nowrap">
                    {formatPrice(itPrice * itQty)}
                  </div>
                  {itQty > 1 && (
                    <div className="text-[0.75rem] text-[#55504A] tabular-nums whitespace-nowrap">
                      {formatPrice(itPrice)} each
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Pricing breakdown */}
        <div className="border-t border-[#E2DBD0] pt-4 space-y-2 text-[0.875rem]">
          <div className="flex justify-between items-baseline gap-2 text-[#55504A]">
            <span className="min-w-0">Subtotal</span>
            <span className="text-[#0A0A0A] font-medium tabular-nums whitespace-nowrap shrink-0">
              {formatPrice(mergedData.subtotal)}
            </span>
          </div>
          <div className="flex justify-between items-baseline gap-2 text-[#55504A]">
            <span className="min-w-0">GST (17%)</span>
            <span className="text-[#0A0A0A] font-medium tabular-nums whitespace-nowrap shrink-0">
              {formatPrice(mergedData.tax)}
            </span>
          </div>
          <div className="flex justify-between items-baseline gap-2 text-[#55504A]">
            <span className="min-w-0 break-words">
              Delivery Method: {getDeliveryLabel(mergedData.deliveryMethod)}
            </span>
            <span className="text-[#2E6930] font-medium tabular-nums whitespace-nowrap shrink-0">
              Free
            </span>
          </div>
          <div className="flex justify-between items-baseline gap-2 text-[#0A0A0A] font-semibold text-[1.125rem] pt-3 border-t border-[#E2DBD0]">
            <span className="min-w-0">Final Total</span>
            <span className="tabular-nums whitespace-nowrap shrink-0">
              {formatPrice(mergedData.finalTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Details Grid: Payment Method & Delivery Address */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Payment Details */}
        <div className="p-6 bg-[#F5F0E8] border border-[#E2DBD0] rounded-[2px] space-y-3">
          <div className="flex items-center gap-2 text-[0.9375rem] font-semibold uppercase tracking-[0.09375rem] text-[#0A0A0A]">
            <CreditCard className="w-4 h-4 text-[#55504A]" />
            <span>Payment Method</span>
          </div>
          <p className="text-[0.875rem] text-[#0A0A0A] font-medium">
            {getPaymentLabel(mergedData.paymentMethod)}
          </p>
          <p className="text-[0.8125rem] text-[#55504A] leading-relaxed">
            {mergedData.paymentMethod === "cashondelivery"
              ? "Payment will be collected upon package delivery by the courier in cash."
              : "Payment has been processed and authorized through secure encrypted channels."}
          </p>
        </div>

        {/* Delivery Details */}
        <div className="p-6 bg-[#F5F0E8] border border-[#E2DBD0] rounded-[2px] space-y-3">
          <div className="flex items-center gap-2 text-[0.9375rem] font-semibold uppercase tracking-[0.09375rem] text-[#0A0A0A]">
            <MapPin className="w-4 h-4 text-[#55504A]" />
            <span>Delivery Address &amp; Info</span>
          </div>
          {mergedData.address ? (
            <div className="text-[0.875rem] text-[#0A0A0A] space-y-1">
              <p className="font-semibold">{mergedData.address.fullName}</p>
              <p>{mergedData.address.street}</p>
              <p>
                {mergedData.address.city}
                {mergedData.address.postalCode ? `, ${mergedData.address.postalCode}` : ""}
              </p>
              <p className="text-[#55504A]">Phone: {mergedData.address.phone}</p>
            </div>
          ) : (
            <p className="text-[0.8125rem] text-[#55504A] leading-relaxed">
              Standard dispatch address associated with your user account.
            </p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
        <Link href="/v2/shop" className="w-full sm:w-auto">
          <Button variant="luxury" className="w-full sm:w-auto px-8 min-h-[46px] flex items-center justify-center gap-2">
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
        <Link href="/v2/account/orders" className="w-full sm:w-auto">
          <Button variant="outline" className="w-full sm:w-auto px-8 min-h-[46px]">
            View My Orders
          </Button>
        </Link>
      </div>
    </div>
  );
}
