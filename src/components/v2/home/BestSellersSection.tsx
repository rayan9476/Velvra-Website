"use client";

import React from "react";
import Link from "next/link";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/types/v2";
import { ProductCard } from "@/components/v2/product/ProductCard";

interface BestSellersSectionProps {
  products: Product[];
  fallbackProducts?: Product[];
}

export function BestSellersSection({
  products,
  fallbackProducts = [],
}: BestSellersSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  // Show Best Sellers only when 4 or more products exist, otherwise fill with newest products
  let displayProducts = products;
  if (displayProducts.length < 4 && fallbackProducts.length > 0) {
    const existingIds = new Set(displayProducts.map((p) => p._id));
    const fill = fallbackProducts.filter((p) => !existingIds.has(p._id));
    displayProducts = [...displayProducts, ...fill];
  }

  // If still less than 4, do not show broken block
  if (displayProducts.length < 4) {
    return null;
  }

  // Show exactly 4 items (or 8 if there are 8 or more), so there is never an orphan card on a second row
  const items =
    displayProducts.length >= 8
      ? displayProducts.slice(0, 8)
      : displayProducts.slice(0, 4);

  return (
    <LazyMotion features={domAnimation}>
      <section className="v2-section-spacing bg-[#F5F0E8] border-b border-[#E2DBD0]">
        <div className="v2-container">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 sm:mb-14 2xl:mb-16 gap-4">
            <div className="space-y-2">
              <span className="v2-label uppercase font-semibold block" style={{ color: "#8A6D1F" }}>
                Essential Edit
              </span>
              <h2 className="v2-section-title font-heading uppercase text-[#141414] font-bold">
                Best Sellers
              </h2>
            </div>
            <Link
              href="/v2/shop"
              className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#55504A] hover:text-[#141414] inline-flex items-center gap-1 group transition-colors"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5 2xl:w-4 2xl:h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[#8A6D1F]" />
            </Link>
          </div>

          {/* Grid columns: 2 (mobile), 4 from xl to 4xl (no 5 or 6 columns) */}
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-12">
            {items.map((product, index) => (
              <m.div
                key={product._id || product.slug}
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: (index % 4) * 0.05, ease }}
              >
                <ProductCard product={product} />
              </m.div>
            ))}
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}
