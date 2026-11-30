import React from "react";
import type { Metadata } from "next";
import {
  getAllCategories,
  getProductsWithCount,
  type ProductSort,
} from "@/sanity/lib/queries";
import { ShopFilters } from "@/components/v2/shop/ShopFilters";
import { ShopProductGrid } from "@/components/v2/shop/ShopProductGrid";
import {
  ShopEmptyState,
  ShopUnknownCategory,
} from "@/components/v2/shop/ShopEmptyState";
import { renderSafeHeadingText } from "@/lib/v2/utils";

export const revalidate = 60;

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    sort?: string;
    stock?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: ShopPageProps): Promise<Metadata> {
  const resolved = await searchParams;
  const categorySlug = resolved.category?.trim();

  if (categorySlug) {
    const categories = await getAllCategories();
    const matched = categories.find(
      (c) => c.slug.toLowerCase() === categorySlug.toLowerCase()
    );

    if (matched) {
      return {
        title: `${matched.title} | VELVRA Luxury Collections`,
        description:
          matched.description ||
          `Explore our timeless collection of luxury ${matched.title}. Expertly tailored with refined silhouettes and premium materials.`,
      };
    }

    return {
      title: "Category Not Found | VELVRA",
      description: "The requested collection could not be found.",
    };
  }

  return {
    title: "Shop All Collections | VELVRA Luxury Minimal",
    description:
      "Explore the complete VELVRA collection of bespoke outerwear, footwear, and accessories. Refined aesthetics, timeless minimalism.",
  };
}

export default async function V2ShopPage({ searchParams }: ShopPageProps) {
  const resolved = await searchParams;
  const categorySlug = resolved.category?.trim() || "";
  const sort = (resolved.sort as ProductSort) || "newest";
  const inStockOnly = resolved.stock === "1";

  // Fetch all categories for filter chips and validation
  const categories = await getAllCategories();

  // Validate category if slug was passed
  let matchedCategory = null;
  let isUnknownCategory = false;

  if (categorySlug) {
    matchedCategory = categories.find(
      (c) => c.slug.toLowerCase() === categorySlug.toLowerCase()
    );
    if (!matchedCategory) {
      isUnknownCategory = true;
    }
  }

  // If unknown category, show elegant fallback
  if (isUnknownCategory) {
    return (
      <div className="flex-1 v2-container v2-page-top">
        <ShopUnknownCategory categorySlug={categorySlug} />
      </div>
    );
  }

  // Fetch first page of products (12 items) with total count
  const { products, total } = await getProductsWithCount({
    categorySlug: matchedCategory ? matchedCategory.slug : undefined,
    sort,
    inStockOnly,
    offset: 0,
    limit: 12,
  });

  const headingText = matchedCategory ? matchedCategory.title : "Shop";
  const labelText = matchedCategory ? "Collection" : "Catalog";
  const countLabel =
    total === 1 ? "1 product" : `${total} products`;

  return (
    <div className="flex-1 v2-container v2-page-top">
      {/* Page Header */}
      <div className="border-b border-[#E2DBD0] pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#8A6D1F]">
            {labelText}
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl uppercase tracking-[0.06em] font-medium text-[#141414] mt-1">
            {renderSafeHeadingText(headingText)}
          </h1>
        </div>
        <p className="text-[0.8125rem] text-[#55504A] uppercase tracking-[0.09375rem] font-medium">
          {countLabel}
        </p>
      </div>

      {/* Filter and Sort Bar */}
      <ShopFilters
        categories={categories}
        currentCategory={matchedCategory ? matchedCategory.slug : ""}
        currentSort={sort}
        inStockOnly={inStockOnly}
      />

      {/* Grid or Empty State */}
      {products.length === 0 ? (
        <ShopEmptyState />
      ) : (
        <ShopProductGrid
          initialProducts={products}
          total={total}
          categorySlug={matchedCategory ? matchedCategory.slug : undefined}
          sort={sort}
          inStockOnly={inStockOnly}
        />
      )}
    </div>
  );
}
