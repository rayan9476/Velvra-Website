"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/app/components/SectionHeading";
import DividerSVG from "@/app/components/DividerSVG";
import { fetchOrders } from "@/app/lib/services";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        let apiOrders = [];
        try {
          const res = await fetchOrders();
          if (Array.isArray(res)) apiOrders = res;
        } catch {
          // Guest or offline
        }

        let localOrders = [];
        try {
          const stored = localStorage.getItem("velvra_orders");
          if (stored) localOrders = JSON.parse(stored);
        } catch {}

        // Merge by order_number or id
        const mergedMap = new Map();
        for (const o of localOrders) {
          const key = o.order_number || o.id;
          if (key) mergedMap.set(String(key), o);
        }
        for (const o of apiOrders) {
          const key = o.order_number || o.id;
          if (key) mergedMap.set(String(key), o);
        }

        const combined = Array.from(mergedMap.values());
        // Sort newest first
        combined.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

        setOrders(combined);
      } catch (err) {
        console.error("Error loading orders:", err);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const getStatusBadge = (status = "pending") => {
    const lower = String(status).toLowerCase();
    let label = "Pending";
    let style = "bg-amber-50 text-amber-800 border-amber-200";

    if (lower === "processing") {
      label = "Paid / Processing";
      style = "bg-blue-50 text-blue-700 border-blue-200";
    } else if (lower === "shipped") {
      label = "Shipped";
      style = "bg-indigo-50 text-indigo-700 border-indigo-200";
    } else if (lower === "delivered") {
      label = "Delivered";
      style = "bg-emerald-50 text-emerald-700 border-emerald-200";
    } else if (lower === "cancelled") {
      label = "Cancelled";
      style = "bg-red-50 text-red-700 border-red-200";
    }

    return (
      <span
        className={`inline-block px-3 py-1 text-[11px] md:text-[12px] font-medium uppercase tracking-wider rounded-full border ${style}`}
      >
        {label}
      </span>
    );
  };

  return (
    <div className="bg-white min-h-screen flex flex-col font-[Tenor_Sans] font-normal pt-4 md:pt-6 pb-24 px-4 md:px-10 lg:px-20 xl:px-40">
      <SectionHeading title="My Orders" />

      <div className="max-w-4xl mx-auto w-full">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#888888]">
            <p className="text-[15px] uppercase tracking-[2px]">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-[#888888] text-[16px] md:text-[18px] uppercase tracking-[3px] mb-4">
              You haven't placed any orders yet
            </p>
            <DividerSVG className="w-[8rem] mb-6" />
            <Link
              href="/products"
              className="px-8 py-4 bg-[#0A0A0A] hover:bg-[#DD8560] text-white text-[13px] md:text-[14px] uppercase tracking-[3px] transition-colors duration-300"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {orders.map((order) => {
              const formattedDate = order.created_at
                ? new Date(order.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Recent";

              const items = order.items || [];
              const totalAmount = order.total || order.final_total || order.total_price || 0;

              return (
                <div
                  key={order.id || order.order_number}
                  className="bg-[#FAFAFA] border border-[#EEEEEE] rounded-xl p-5 md:p-6"
                >
                  {/* Order header row */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#EEEEEE]">
                    <div>
                      <p className="text-[#888888] text-[11px] md:text-[12px] uppercase tracking-[2px]">
                        Order #{order.order_number || order.id}
                      </p>
                      <p className="text-[#555555] text-[12px] md:text-[13px] mt-0.5">
                        Placed on {formattedDate}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {getStatusBadge(order.status)}
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="divide-y divide-[#EEEEEE] py-2">
                    {items.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className="py-3 flex gap-4 items-center"
                      >
                        {item.image && (
                          <figure className="relative shrink-0 w-[60px] h-[75px] md:w-[70px] md:h-[90px] bg-[#F5F3F0] rounded overflow-hidden">
                            <Image
                              src={item.image}
                              alt={item.name || "Product"}
                              fill
                              className="object-cover object-top"
                            />
                          </figure>
                        )}

                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] md:text-[15px] text-[#111111] tracking-wide leading-snug">
                            {item.name}
                          </p>

                          {(item.size || item.color) && (
                            <div className="flex items-center gap-3 mt-1 text-[11px] md:text-[12px] text-[#777777] tracking-wider uppercase">
                              {item.size && <span>Size: {item.size}</span>}
                              {item.color && (
                                <span className="flex items-center gap-1.5">
                                  Color:
                                  <span
                                    className="inline-block w-3 h-3 rounded-full border border-gray-300"
                                    style={{ backgroundColor: item.color }}
                                    title={item.color}
                                  />
                                </span>
                              )}
                            </div>
                          )}

                          <p className="text-[11px] md:text-[12px] text-[#888888] mt-1">
                            Qty: {item.qty || item.quantity || 1} × ${Number(item.price || 0).toLocaleString()}
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-[13px] md:text-[15px] text-[#111111] font-medium">
                            ${(Number(item.price || 0) * Number(item.qty || item.quantity || 1)).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-[#EEEEEE] text-[13px] md:text-[15px]">
                    <span className="text-[#777777] uppercase tracking-wider text-[11px] md:text-[12px]">
                      Payment: {order.payment_method === "card" ? "Card / Stripe" : order.payment_method === "jazzcash" ? "JazzCash" : "Cash on Delivery"}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[#888888] uppercase tracking-wider text-[11px] md:text-[12px]">Total:</span>
                      <span className="text-[#DD8560] font-semibold text-[15px] md:text-[17px]">
                        ${Number(totalAmount).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
