import * as React from "react";
import { AccountNav } from "./AccountNav";

export const metadata = {
  title: "Client Portal — VELVRA",
  description: "Manage your bespoke orders, deliveries, and private client profile.",
};

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1 w-full bg-[#F5F0E8] text-[#141414] v2-page-top">
      <div className="w-[min(100%,75rem)] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <span className="text-[0.75rem] sm:text-[0.8125rem] uppercase tracking-[0.1875rem] font-semibold text-[#8A6D1F] block mb-1">
            Private Client Portal
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl uppercase tracking-[0.125rem] font-light text-[#141414]">
            My Account
          </h1>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8">
          <AccountNav />
        </div>

        {/* Content */}
        <div className="w-full">{children}</div>
      </div>
    </div>
  );
}
