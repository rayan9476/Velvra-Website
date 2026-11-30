import React from "react";
import type { Product } from "@/types/v2";
import { ProductCard } from "@/components/v2/product/ProductCard";

interface ProductRelatedProps {
  products: Product[];
}

export function ProductRelated({ products }: ProductRelatedProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="w-full pt-16 md:pt-24 border-t border-[#E2DBD0] mt-16 md:mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
        <div>
          <span className="text-[0.8125rem] uppercase tracking-[0.1em] font-semibold text-[#8A6D1F]">
            Curated For You
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl uppercase tracking-[0.06em] text-[#141414] font-medium mt-1">
            You May Also Like
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {products.map((p) => (
          <ProductCard key={p._id || p.slug} product={p} />
        ))}
      </div>
    </section>
  );
}
