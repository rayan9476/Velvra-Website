import React from "react";
import {
  getAllCategories,
  getAllProducts,
  getFeaturedProducts,
  getBestSellerProducts,
} from "@/sanity/lib/queries";
import { HeroSection } from "@/components/v2/home/HeroSection";
import { CollectionsSection } from "@/components/v2/home/CollectionsSection";
import { NewArrivalsSection } from "@/components/v2/home/NewArrivalsSection";
import { EditorialBannerSection } from "@/components/v2/home/EditorialBannerSection";
import { BestSellersSection } from "@/components/v2/home/BestSellersSection";
import { BrandStorySection } from "@/components/v2/home/BrandStorySection";
import { TrustStripSection } from "@/components/v2/home/TrustStripSection";

export const revalidate = 60;

export const metadata = {
  title: "VELVRA — Elegance Redefined | Luxury Modern Storefront",
  description:
    "Curated modern elegance, bespoke apparel, architectural tailoring, and timeless minimal design.",
};

export default async function V2HomePage() {
  // Fetch Sanity data in parallel with automatic error handling
  const [categories, allProducts, bestSellers] =
    await Promise.all([
      getAllCategories(),
      getAllProducts({ limit: 16 }),
      getBestSellerProducts(8),
    ]);

  return (
    <div className="flex-1 flex flex-col w-full bg-[#F5F0E8] text-[#0A0A0A]">
      {/* 1. Hero Cross-fade Section */}
      <HeroSection />

      {/* 2. Collections / Categories Series (with product image fallback) */}
      {categories.length > 0 && (
        <CollectionsSection categories={categories} products={allProducts} />
      )}

      {/* 3. New Arrivals Horizontal Scroll-Snap Carousel */}
      {allProducts.length > 0 && <NewArrivalsSection products={allProducts} />}

      {/* 4. Editorial Split Banner */}
      <EditorialBannerSection />

      {/* 5. Best Sellers Section (guarantees exactly 4 or 8 items) */}
      <BestSellersSection
        products={bestSellers}
        fallbackProducts={allProducts}
      />

      {/* 6. Brand Story (text only, centered, large serif paragraph, no product photo) */}
      <BrandStorySection />

      {/* 7. Trust Strip above footer */}
      <TrustStripSection />
    </div>
  );
}
