"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Package,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  AlertCircle,
  MapPin,
  CreditCard,
  ShoppingBag,
  RefreshCw,
} from "lucide-react";
import { ordersApi } from "@/lib/v2/api";
import type { Order, OrderStatus } from "@/types/v2";
import { Button } from "@/components/v2/ui/button";
import { Collapsible } from "@/components/v2/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/v2/ui/dialog";
import { toast } from "sonner";
import { cn, formatPrice } from "@/lib/v2/utils";

type FilterTab = "all" | "active" | "delivered" | "cancelled";

const TAB_CONFIG: Array<{ id: FilterTab; label: string }> = [
  { id: "all", label: "All Orders" },
  { id: "active", label: "Active" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

function getStatusBadge(status: OrderStatus | string) {
  switch (status?.toLowerCase()) {
    case "pending":
      return {
        label: "Pending",
        icon: Clock,
        className: "bg-[#FFF9E6] text-[#8A6D1F] border-[#EAD8A0]",
      };
    case "processing":
      return {
        label: "Processing",
        icon: RefreshCw,
        className: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
      };
    case "shipped":
      return {
        label: "Shipped",
        icon: Truck,
        className: "bg-[#F3E8FF] text-[#6B21A8] border-[#DDD6FE]",
      };
    case "delivered":
      return {
        label: "Delivered",
        icon: CheckCircle2,
        className: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
      };
    case "cancelled":
      return {
        label: "Cancelled",
        icon: XCircle,
        className: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
      };
    default:
      return {
        label: status || "Unknown",
        icon: Clock,
        className: "bg-[#F5F0E8] text-[#55504A] border-[#E2DBD0]",
      };
  }
}

function formatPaymentMethod(method?: string | null) {
  if (!method) return "Cash on delivery";
  const m = method.toLowerCase();
  if (m === "cashondelivery" || m === "cod") return "Cash on delivery";
  if (m === "card" || m === "stripe") return "Card";
  if (m === "jazzcash") return "JazzCash";
  return method;
}

function formatDeliveryMethod(method?: string | null) {
  if (!method) return null;
  const m = method.toLowerCase();
  if (m === "standard") return "Standard Delivery (3-5 business days)";
  if (m === "express") return "Express Delivery (1-2 business days)";
  if (m === "pickup") return "Bespoke Boutique Pickup";
  return method;
}

export default function MyOrdersPage() {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<FilterTab>("all");
  const [expandedOrders, setExpandedOrders] = React.useState<Record<number, boolean>>({});
  const [cancellingOrder, setCancellingOrder] = React.useState<Order | null>(null);
  const [cancelLoading, setCancelLoading] = React.useState(false);
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const fetchOrders = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ordersApi.getOrders(false);
      setOrders(data.orders || []);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unable to retrieve order history.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const toggleExpand = (orderId: number) => {
    setExpandedOrders((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleConfirmCancel = async () => {
    if (!cancellingOrder) return;
    const targetId = cancellingOrder.id;
    const previousOrders = [...orders];

    // Optimistic update
    setOrders((current) =>
      current.map((ord) =>
        ord.id === targetId ? { ...ord, status: "cancelled" as OrderStatus } : ord
      )
    );
    setCancelLoading(true);

    try {
      await ordersApi.cancelOrder(targetId);
      toast.success("Order cancelled successfully");
      setCancellingOrder(null);
    } catch (err: unknown) {
      // Rollback on error
      setOrders(previousOrders);
      const message =
        err instanceof Error ? err.message : "Unable to cancel order.";
      toast.error(message);
    } finally {
      setCancelLoading(false);
    }
  };

  // Filtered orders
  const filteredOrders = React.useMemo(() => {
    return orders.filter((order) => {
      if (activeTab === "all") return true;
      if (activeTab === "active") {
        return (
          order.status === "pending" ||
          order.status === "processing" ||
          order.status === "shipped"
        );
      }
      if (activeTab === "delivered") {
        return order.status === "delivered";
      }
      if (activeTab === "cancelled") {
        return order.status === "cancelled";
      }
      return true;
    });
  }, [orders, activeTab]);

  const formatDateTime = (dateStr: string) => {
    if (!isMounted) return dateStr;
    try {
      const d = new Date(dateStr);
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(d);
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2DBD0] pb-2">
        {TAB_CONFIG.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = orders.filter((o) => {
            if (tab.id === "all") return true;
            if (tab.id === "active") {
              return (
                o.status === "pending" ||
                o.status === "processing" ||
                o.status === "shipped"
              );
            }
            if (tab.id === "delivered") return o.status === "delivered";
            if (tab.id === "cancelled") return o.status === "cancelled";
            return true;
          }).length;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 px-3.5 py-2 text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium rounded-[2px] transition-colors min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#141414]",
                isActive
                  ? "bg-[#141414] text-[#FAF8F5] font-semibold"
                  : "bg-white border border-[#E2DBD0] text-[#55504A] hover:text-[#141414] hover:bg-[#FAF8F5]"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "text-[0.6875rem] px-1.5 py-0.5 rounded-full font-bold",
                  isActive
                    ? "bg-[#C9A84C] text-[#141414]"
                    : "bg-[#EBE5DC] text-[#55504A]"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="bg-white border border-[#E2DBD0] rounded-[2px] p-6 space-y-4 animate-pulse"
            >
              <div className="flex justify-between items-center pb-4 border-b border-[#E2DBD0]">
                <div className="space-y-2">
                  <div className="h-5 w-40 bg-[#EBE5DC] rounded" />
                  <div className="h-4 w-28 bg-[#EBE5DC] rounded" />
                </div>
                <div className="h-7 w-24 bg-[#EBE5DC] rounded" />
              </div>
              <div className="space-y-3">
                <div className="h-16 bg-[#EBE5DC] rounded" />
                <div className="h-16 bg-[#EBE5DC] rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="bg-white border border-red-200 rounded-[2px] p-8 text-center space-y-4">
          <div className="inline-flex p-3 bg-red-50 text-red-600 rounded-full">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg uppercase tracking-[0.125rem] font-medium text-[#141414]">
              Unable to Load Orders
            </h3>
            <p className="text-[0.9375rem] text-[#55504A] mt-1 max-w-md mx-auto">
              {error}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={fetchOrders}
            className="uppercase tracking-[0.09375rem] text-[0.8125rem] min-h-[44px]"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredOrders.length === 0 && (
        <div className="bg-white border border-[#E2DBD0] rounded-[2px] p-10 sm:p-14 text-center space-y-5">
          <div className="inline-flex p-4 bg-[#F5F0E8] text-[#55504A] rounded-full">
            <Package className="w-8 h-8 text-[#8A6D1F]" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl uppercase tracking-[0.125rem] font-light text-[#141414]">
              {activeTab === "all"
                ? "No Orders Found"
                : `No ${activeTab} Orders`}
            </h3>
            <p className="text-[0.9375rem] text-[#55504A] mt-1 max-w-md mx-auto font-normal">
              {activeTab === "all"
                ? "You have not placed any orders yet. Discover our latest collections and bespoke creations."
                : `There are currently no orders under the ${activeTab} filter.`}
            </p>
          </div>
          <div>
            <Link href="/v2/shop">
              <Button variant="luxury" className="uppercase tracking-[0.125rem] min-h-[44px]">
                <ShoppingBag className="w-4 h-4 mr-2" />
                Explore Shop
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Orders List */}
      {!loading && !error && filteredOrders.length > 0 && (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const isExpanded = !!expandedOrders[order.id];
            const badge = getStatusBadge(order.status);
            const BadgeIcon = badge.icon;
            const isPending = order.status?.toLowerCase() === "pending";

            // Address object: prefer nested shipping, otherwise check top-level columns
            const shipping =
              order.shipping ||
              (order.shipping_name || order.shipping_address
                ? {
                    contactPhone: order.contact_phone || null,
                    name: order.shipping_name || null,
                    phone: order.shipping_phone || null,
                    address: order.shipping_address || null,
                    city: order.shipping_city || null,
                    postalCode: order.shipping_postal_code || null,
                  }
                : null);

            const hasValidAddress = Boolean(
              shipping &&
                (shipping.name || shipping.address || shipping.city)
            );

            const deliveryMethodName = formatDeliveryMethod(
              order.deliveryMethod || order.delivery_method
            );

            const subtotal = Number(order.total_price) || 0;
            const tax = Number(order.tax) || 0;
            const finalTotal = Number(order.final_total) || subtotal + tax;

            return (
              <div
                key={order.id}
                className="bg-white border border-[#E2DBD0] rounded-[2px] shadow-xs overflow-hidden transition-all duration-200"
              >
                {/* Header Row */}
                <div className="p-4 sm:p-6 bg-[#FAF8F5] border-b border-[#E2DBD0] flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[0.75rem] uppercase tracking-[0.09375rem] text-[#55504A] font-semibold">
                        Order
                      </span>
                      <span className="text-[0.9375rem] font-semibold text-[#141414] tracking-wide font-mono">
                        {order.order_number || `#${order.id}`}
                      </span>
                    </div>
                    <p className="text-[0.8125rem] text-[#55504A]">
                      Placed on {formatDateTime(order.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Status Badge */}
                    <div
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 text-[0.75rem] uppercase tracking-[0.09375rem] font-semibold border rounded-[2px]",
                        badge.className
                      )}
                    >
                      <BadgeIcon className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                      <span>{badge.label}</span>
                    </div>

                    {/* Expand/Collapse Toggle */}
                    <button
                      type="button"
                      onClick={() => toggleExpand(order.id)}
                      aria-expanded={isExpanded}
                      aria-controls={`order-details-${order.id}`}
                      aria-label={isExpanded ? "Collapse order details" : "Expand order details"}
                      className="p-2 border border-[#E2DBD0] bg-white hover:bg-[#F5F0E8] text-[#141414] rounded-[2px] min-w-[40px] min-h-[40px] inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#141414]"
                    >
                      <ChevronDown
                        className={cn(
                          "w-4 h-4 text-[#141414] transition-transform duration-200",
                          isExpanded && "rotate-180"
                        )}
                      />
                    </button>
                  </div>
                </div>

                {/* Main Card Content */}
                <div className="p-4 sm:p-6 space-y-6">
                  {/* Summary Bar: Payment & Total */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2DBD0]/60 text-[0.875rem]">
                    <div className="flex items-center gap-2 text-[#55504A]">
                      <CreditCard className="w-4 h-4 text-[#8A6D1F]" />
                      <span>Payment:</span>
                      <strong className="text-[#141414] font-medium">
                        {formatPaymentMethod(order.payment_method)}
                      </strong>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[#55504A]">Total:</span>
                      <span className="text-base sm:text-lg font-bold text-[#141414] tracking-wide">
                        Rs. {finalTotal.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="space-y-4">
                    <span className="text-[0.75rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A] block">
                      Items ({order.items?.length || 0})
                    </span>

                    {order.items && order.items.length > 0 ? (
                      <div className="divide-y divide-[#E2DBD0]/50">
                        {order.items.map((item, idx) => {
                          const itemPrice = Number(item.price) || 0;
                          const itemQty = Number(item.quantity) || 1;
                          const lineTotal = itemPrice * itemQty;

                          const isHex = (val?: string | null) =>
                            Boolean(val && /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(val.trim()));

                          const rawColor = ("color" in item && item.color) ? String(item.color) : "#141414";
                          const rawColorName = ("colorName" in item && (item as unknown as { colorName?: string }).colorName) ? String((item as unknown as { colorName?: string }).colorName) : "";

                          const swatchBg = isHex(rawColor)
                            ? rawColor
                            : (isHex(rawColorName) ? rawColorName : rawColor || "#141414");

                          const colorDisplayName = rawColorName && !isHex(rawColorName)
                            ? rawColorName
                            : (!isHex(rawColor) ? rawColor : "");

                          const colorAriaLabel = colorDisplayName || (isHex(rawColor) ? rawColor : "Selected color");

                          return (
                            <div
                              key={`${order.id}-item-${idx}`}
                              className="py-4 first:pt-0 last:pb-0 grid grid-cols-[4.5rem_minmax(0,1fr)] sm:grid-cols-[4.5rem_minmax(0,1fr)_auto] gap-3 sm:gap-4 items-start sm:items-center"
                            >
                              {/* Column 1: Thumbnail (4.5rem wide, 4:5, soft --image-bg, 4px radius) */}
                              <div className="relative w-[4.5rem] h-[5.625rem] aspect-[4/5] bg-[var(--image-bg,#EBE5DC)] rounded-[4px] overflow-hidden shrink-0 border border-[#E2DBD0]">
                                {item.image ? (
                                  <Image
                                    src={item.image}
                                    alt={item.name || "Item"}
                                    fill
                                    sizes="4.5rem"
                                    className="object-cover mix-blend-multiply"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-[0.625rem] text-[#55504A] font-medium tracking-wider select-none">
                                    <Package className="w-5 h-5 opacity-40" />
                                  </div>
                                )}
                              </div>

                              {/* Column 2: Content Column with min-width: 0 */}
                              <div className="min-w-0 flex flex-col gap-1.5 sm:gap-1">
                                {/* 1) Product name wrapping up to 2 lines */}
                                <h4 className="font-sans line-clamp-2 [word-break:normal] [overflow-wrap:anywhere] text-[0.875rem] sm:text-[0.9375rem] font-medium text-[#141414] leading-snug">
                                  {item.name || "Apparel Item"}
                                </h4>

                                {/* 2) Details line that wraps with color dot and never hex text */}
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-[#55504A]">
                                  <span>Size: <strong className="text-[#141414] font-medium">{item.size || "M"}</strong></span>
                                  <span className="inline-flex items-center gap-1.5" title={colorAriaLabel}>
                                    <span>Color:</span>
                                    <span
                                      className="w-[0.875rem] h-[0.875rem] rounded-full border border-black/20 shrink-0 inline-block align-middle"
                                      style={{ backgroundColor: swatchBg }}
                                      aria-label={`Color: ${colorAriaLabel}`}
                                      role="img"
                                    />
                                    {colorDisplayName ? (
                                      <strong className="text-[#141414] font-medium">{colorDisplayName}</strong>
                                    ) : null}
                                  </span>
                                  <span>Qty: <strong className="text-[#141414] font-medium">{itemQty}</strong></span>
                                </div>

                                {/* 3) Price on its own line on mobile (< 40rem), right aligned */}
                                <div className="text-right sm:hidden pt-0.5">
                                  <span className="text-[0.9375rem] font-semibold text-[#141414] tabular-nums whitespace-nowrap">
                                    {formatPrice(lineTotal)}
                                  </span>
                                  {itemQty > 1 && (
                                    <span className="block text-[0.6875rem] text-[#55504A] tabular-nums whitespace-nowrap">
                                      {formatPrice(itemPrice)} each
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Column 3: Price for Desktop */}
                              <div className="hidden sm:block text-right shrink-0 pl-2">
                                <p className="text-[0.9375rem] font-semibold text-[#141414] tabular-nums whitespace-nowrap">
                                  {formatPrice(lineTotal)}
                                </p>
                                {itemQty > 1 && (
                                  <p className="text-[0.75rem] text-[#55504A] tabular-nums whitespace-nowrap">
                                    {formatPrice(itemPrice)} each
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[0.8125rem] text-[#55504A]">
                        Item details unavailable
                      </p>
                    )}
                  </div>

                  {/* Expandable Breakdown Section */}
                  <Collapsible open={isExpanded} id={`order-details-${order.id}`}>
                    <div className="pt-6 border-t border-[#E2DBD0] space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Delivery Method & Shipping Address */}
                        <div className="space-y-4">
                          {deliveryMethodName && (
                            <div className="space-y-1">
                              <span className="text-[0.75rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A] block">
                                Delivery Method
                              </span>
                              <div className="flex items-center gap-2 text-[0.875rem] text-[#141414] font-medium">
                                <Truck className="w-4 h-4 text-[#8A6D1F]" />
                                <span>{deliveryMethodName}</span>
                              </div>
                            </div>
                          )}

                          {hasValidAddress && shipping && (
                            <div className="space-y-1.5">
                              <span className="text-[0.75rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A] block">
                                Shipping Address
                              </span>
                              <div className="p-3 bg-[#FAF8F5] border border-[#E2DBD0] rounded-[2px] text-[0.875rem] space-y-1 text-[#141414]">
                                <div className="flex items-center gap-1.5 font-medium">
                                  <MapPin className="w-3.5 h-3.5 text-[#8A6D1F]" />
                                  <span>{shipping.name}</span>
                                </div>
                                <p className="text-[#55504A] pl-5">{shipping.address}</p>
                                <p className="text-[#55504A] pl-5">
                                  {shipping.city}
                                  {shipping.postalCode ? `, ${shipping.postalCode}` : ""}
                                </p>
                                {shipping.phone && (
                                  <p className="text-[#55504A] pl-5">
                                    Contact: {shipping.phone}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Order Calculation Ledger */}
                        <div className="space-y-2.5 bg-[#FAF8F5] border border-[#E2DBD0] p-4 rounded-[2px] text-[0.875rem]">
                          <span className="text-[0.75rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A] block mb-2">
                            Order Ledger
                          </span>
                          <div className="flex justify-between text-[#55504A]">
                            <span>Items Subtotal</span>
                            <span className="text-[#141414] font-medium">
                              Rs. {subtotal.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between text-[#55504A]">
                            <span>GST (17%)</span>
                            <span className="text-[#141414] font-medium">
                              Rs. {tax.toLocaleString()}
                            </span>
                          </div>
                          <div className="pt-2 border-t border-[#E2DBD0] flex justify-between text-base font-bold text-[#141414]">
                            <span>Final Total</span>
                            <span>Rs. {finalTotal.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Collapsible>

                  {/* Actions Bar (Cancel Order only for pending orders) */}
                  {isPending && (
                    <div className="pt-4 border-t border-[#E2DBD0] flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setCancellingOrder(order)}
                        className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-red-700 border-red-300 hover:bg-red-50 hover:text-red-800 min-h-[44px]"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Cancel Order
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Order Confirmation Dialog */}
      <Dialog
        open={Boolean(cancellingOrder)}
        onOpenChange={(open) => {
          if (!open && !cancelLoading) {
            setCancellingOrder(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Order</DialogTitle>
            <DialogDescription>
              Are you sure you wish to cancel order{" "}
              <strong className="text-[#141414] font-mono">
                {cancellingOrder?.order_number || `#${cancellingOrder?.id}`}
              </strong>
              ? This action cannot be undone and allocated items will be returned to stock.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              disabled={cancelLoading}
              onClick={() => setCancellingOrder(null)}
              className="min-h-[44px] uppercase tracking-[0.09375rem] text-[0.8125rem]"
            >
              Keep Order
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={cancelLoading}
              onClick={handleConfirmCancel}
              className="min-h-[44px] uppercase tracking-[0.09375rem] text-[0.8125rem] bg-red-600 hover:bg-red-700 text-white"
            >
              {cancelLoading ? "Cancelling..." : "Confirm Cancellation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
