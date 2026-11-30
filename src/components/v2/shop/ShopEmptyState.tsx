import React from "react";
import Link from "next/link";

interface ShopEmptyStateProps {
  message?: string;
  description?: string;
}

export function ShopEmptyState({
  message = "No products found",
  description = "We couldn't find any products matching your selected criteria.",
}: ShopEmptyStateProps) {
  return (
    <div className="py-24 text-center space-y-4">
      <p className="font-heading text-lg sm:text-xl uppercase tracking-[0.1em] text-[#141414]">
        {message}
      </p>
      <p className="text-[0.9375rem] text-[#55504A] max-w-[50ch] mx-auto">
        {description}
      </p>
      <div className="pt-2">
        <Link
          href="/v2/shop"
          className="inline-flex items-center justify-center min-w-[180px] h-11 px-6 border border-[#141414] bg-[#141414] text-[#FAF8F5] hover:bg-[#222222] text-[0.8125rem] uppercase tracking-[0.1em] font-medium transition-colors"
        >
          Clear filters
        </Link>
      </div>
    </div>
  );
}

export function ShopUnknownCategory({ categorySlug }: { categorySlug: string }) {
  return (
    <div className="py-24 text-center space-y-4">
      <span className="text-[0.8125rem] uppercase tracking-[0.1em] font-semibold text-[#8A6D1F]">
        Collection Not Found
      </span>
      <h2 className="font-heading text-2xl sm:text-3xl uppercase tracking-[0.1em] text-[#141414]">
        Category Unknown
      </h2>
      <p className="text-[0.9375rem] text-[#55504A] max-w-[50ch] mx-auto">
        The category &ldquo;{categorySlug}&rdquo; does not exist in our catalog.
      </p>
      <div className="pt-2">
        <Link
          href="/v2/shop"
          className="inline-flex items-center justify-center min-w-[180px] h-11 px-6 border border-[#141414] bg-[#141414] text-[#FAF8F5] hover:bg-[#222222] text-[0.8125rem] uppercase tracking-[0.1em] font-medium transition-colors"
        >
          View All Products
        </Link>
      </div>
    </div>
  );
}
