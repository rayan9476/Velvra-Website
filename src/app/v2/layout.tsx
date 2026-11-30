import React from "react";
import "@/styles/v2.css";
import { Inter } from "next/font/google";
import { getAllCategories } from "@/sanity/lib/queries";
import { Navbar } from "@/components/v2/layout/Navbar";
import { CartDrawer } from "@/components/v2/layout/CartDrawer";
import { Footer } from "@/components/v2/layout/Footer";
import { Toaster } from "@/components/v2/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter-v2",
  display: "swap",
});

export const metadata = {
  title: "VELVRA — Luxury Modern Storefront",
  description: "Curated modern elegance, bespoke apparel and timeless design.",
};

export default async function V2Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await getAllCategories();

  return (
    <div className={`v2 ${inter.variable} min-h-screen bg-[#F5F0E8] text-[#141414] flex flex-col antialiased selection:bg-[#C9A84C] selection:text-black`}>
      {/* v2 Navigation */}
      <Navbar categories={categories} />

      {/* Persistent v2 Shopping Bag Drawer */}
      <CartDrawer />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col w-full">
        {children}
      </main>

      {/* v2 Footer */}
      <Footer categories={categories} />

      {/* Luxury Toasts */}
      <Toaster position="bottom-right" />
    </div>
  );
}