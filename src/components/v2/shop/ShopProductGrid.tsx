"use client";

import React, { useState, useEffect } from "react";
import type { Product } from "@/types/v2";
import type { ProductSort } from "@/sanity/lib/queries";
import { ProductCard } from "@/components/v2/product/ProductCard";
import { loadMoreProducts } from "@/app/v2/shop/actions";

interface ShopProductGridProps {
  initialProducts: Product[];
  total: number;
  categorySlug?: string;
  sort?: ProductSort;
  inStockOnly?: boolean;
}

export function ShopProductGrid({
  initialProducts,
  total: initialTotal,
  categorySlug,
  sort,
  inStockOnly,
}: ShopProductGridProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [total, setTotal] = useState<number>(initialTotal);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Sync state if initialProducts or total changes from server navigation
  useEffect(() => {
    setProducts(initialProducts);
    setTotal(initialTotal);
  }, [initialProducts, initialTotal]);

  const hasMore = products.length < total;

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);

    try {
      const res = await loadMoreProducts({
        categorySlug,
        sort,
        inStockOnly,
        offset: products.length,
        limit: 12,
      });

      setProducts((prev) => [...prev, ...res.products]);
      setTotal(res.total);
    } catch (err) {
      console.error("Error loading more products:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <div className="w-full flex flex-col">
      {/* Product Grid: 2 cols on mobile, 3 cols on md, 4 cols from xl */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 items-stretch">
        {products.map((product, idx) => (
          <ProductCard
            key={`${product._id || product.slug}-${idx}`}
            product={product}
            priority={idx < 4}
          />
        ))}
      </div>

      {/* Pagination / Load More Section */}
      <div className="mt-12 md:mt-16 text-center flex flex-col items-center justify-center space-y-4">
        <p className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#55504A]">
          Showing {products.length} of {total} {total === 1 ? "product" : "products"}
        </p>

        {hasMore && (
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="inline-flex items-center justify-center min-w-[200px] h-12 px-8 border border-[#141414] bg-transparent text-[#141414] hover:bg-[#141414] hover:text-[#FAF8F5] transition-all duration-200 text-[0.8125rem] uppercase tracking-[0.12em] font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none"
          >
            {isLoadingMore ? "Loading..." : "Load More"}
          </button>
        )}
      </div>
    </div>
  );
}
