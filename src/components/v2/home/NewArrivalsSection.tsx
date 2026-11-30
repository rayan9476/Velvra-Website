"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/types/v2";
import { ProductCard } from "@/components/v2/product/ProductCard";

interface NewArrivalsSectionProps {
  products: Product[];
}

export function NewArrivalsSection({ products }: NewArrivalsSectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  if (!products || products.length === 0) {
    return null;
  }

  // Display newest first
  const displayProducts = products.slice(0, 10);

  const handleScroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const scrollAmount = container.clientWidth * 0.75;
    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <LazyMotion features={domAnimation}>
      <section className="v2-section-spacing bg-[#F5F0E8] border-b border-[#E2DBD0] overflow-hidden">
        <div className="v2-container">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 gap-4">
            <div className="space-y-2">
              <span
                className="v2-label uppercase font-semibold block"
                style={{ color: "#8A6D1F" }}
              >
                Fresh From The Atelier
              </span>
              <h2 className="v2-section-title font-heading uppercase text-[#141414] font-bold">
                New Arrivals
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/v2/shop?sort=newest"
                className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#55504A] hover:text-[#141414] inline-flex items-center gap-1 group transition-colors"
              >
                <span>View All New</span>
                <ArrowUpRight className="w-3.5 h-3.5 2xl:w-4 2xl:h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[#8A6D1F]" />
              </Link>

              {/* Prev / Next Buttons for Desktop */}
              <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-[#E2DBD0]">
                <button
                  type="button"
                  onClick={() => handleScroll("left")}
                  aria-label="Previous products"
                  className="p-2 rounded-[2px] border border-[#E2DBD0] hover:border-[#0A0A0A] hover:bg-[#EBE5DC] text-[#0A0A0A] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A]"
                >
                  <ChevronLeft className="w-4 h-4 2xl:w-5 2xl:h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleScroll("right")}
                  aria-label="Next products"
                  className="p-2 rounded-[2px] border border-[#E2DBD0] hover:border-[#0A0A0A] hover:bg-[#EBE5DC] text-[#0A0A0A] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A]"
                >
                  <ChevronRight className="w-4 h-4 2xl:w-5 2xl:h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Horizontal Scroll-Snap Carousel: 68vw on mobile (visible peek), responsive on desktop */}
          <div
            ref={scrollContainerRef}
            tabIndex={0}
            role="region"
            aria-label="New Arrivals Carousel"
            // className="v2-carousel flex gap-3 sm:gap-6 overflow-x-auto snap-x snap-mandatory py-2 -mx-[clamp(1.25rem,3.5vw,4.5rem)] px-[clamp(1.25rem,3.5vw,4.5rem)] sm:mx-0 sm:px-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A]"
            className="v2-carousel flex gap-3 sm:gap-6 overflow-x-auto snap-x snap-mandatory py-2 -mx-[clamp(1.25rem,3.5vw,4.5rem)] px-[clamp(1.25rem,3.5vw,4.5rem)] scroll-px-[clamp(1.25rem,3.5vw,4.5rem)] sm:scroll-px-0 sm:mx-0 sm:px-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A]"
          >
            {displayProducts.map((product) => (
              <div
                key={product._id || product.slug}
                className="w-[clamp(11rem,68vw,15rem)] sm:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.125rem)] flex-shrink-0 snap-start"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}
