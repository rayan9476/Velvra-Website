"use client";

import React from "react";
import { Truck, RotateCcw, ShieldCheck, Banknote } from "lucide-react";

const TRUST_FEATURES = [
  {
    icon: Truck,
    title: "Complimentary Delivery",
    description: "On all bespoke orders exceeding Rs. 10,000",
  },
  {
    icon: RotateCcw,
    title: "7-Day Returns",
    description: "Complimentary doorstep pickup and easy exchanges",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    description: "End-to-end encrypted checkout and card transactions",
  },
  {
    icon: Banknote,
    title: "Cash on Delivery",
    description: "Inspect and pay upon arrival nationwide",
  },
];

export function TrustStripSection() {
  return (
    <section className="bg-[#EBE5DC] border-b border-[#E2DBD0] py-12 lg:py-16 selection:bg-[#C9A84C] selection:text-black">
      <div className="v2-container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 2xl:gap-8">
          {TRUST_FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex items-start gap-4 p-2 sm:p-0 text-left"
              >
                <div className="p-2.5 rounded-[2px] bg-[#F5F0E8] border border-[#E2DBD0] flex-shrink-0" style={{ color: "#8A6D1F" }}>
                  <Icon className="w-5 h-5 2xl:w-6 2xl:h-6" strokeWidth={1.2} />
                </div>
                <div className="space-y-1">
                  <h4 className="font-heading text-[0.8125rem] sm:text-[0.875rem] uppercase tracking-[0.09375rem] font-semibold text-[var(--foreground)]">
                    {item.title}
                  </h4>
                  <p className="text-[0.9375rem] text-[#55504A] font-normal leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
