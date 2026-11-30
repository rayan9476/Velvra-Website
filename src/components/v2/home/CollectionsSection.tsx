"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Category, Product } from "@/types/v2";
import { cn, renderSafeHeadingText } from "@/lib/v2/utils";

interface CollectionsSectionProps {
  categories: Category[];
  products?: Product[];
}

export function CollectionsSection({ categories, products = [] }: CollectionsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  if (!categories || categories.length === 0) {
    return null;
  }

  // Display top 4 categories
  const displayCategories = categories.slice(0, 4);

  return (
    <LazyMotion features={domAnimation}>
      <section className="v2-section-spacing bg-[#F5F0E8] border-b border-[#E2DBD0]">
        <div className="v2-container">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 2xl:mb-16 gap-4">
            <div className="space-y-2">
              <span className="v2-label uppercase font-semibold block" style={{ color: "#8A6D1F" }}>
                Curated Series
              </span>
              <h2 className="v2-section-title font-heading uppercase text-[#141414] font-bold">
                Collections
              </h2>
            </div>
            <Link
              href="/v2/shop"
              className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#55504A] hover:text-[#141414] inline-flex items-center gap-1 group transition-colors"
            >
              <span>View All Categories</span>
              <ArrowUpRight className="w-3.5 h-3.5 2xl:w-4 2xl:h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[#8A6D1F]" />
            </Link>
          </div>

          {/* Category Tiles Grid: 2 columns mobile, 4 columns from xl to 4xl */}
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
            {displayCategories.map((category, index) => {
              const isOddTotal = displayCategories.length % 2 === 1;
              const isLastOdd = isOddTotal && index === displayCategories.length - 1;

              // Fallback to first product image of that category if category has no image
              const matchedProduct = products.find(
                (p) =>
                  p.category?.slug === category.slug ||
                  p.category?._id === category._id ||
                  p.category?.title === category.title
              );
              const fallbackImage = matchedProduct?.images?.[0]?.url;
              const fallbackLqip = matchedProduct?.images?.[0]?.lqip;

              return (
                <CategoryCard
                  key={category._id || category.slug}
                  category={category}
                  fallbackImage={fallbackImage}
                  fallbackLqip={fallbackLqip}
                  index={index}
                  isLastOdd={isLastOdd}
                  prefersReducedMotion={Boolean(prefersReducedMotion)}
                  ease={ease}
                />
              );
            })}
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}

interface CategoryCardProps {
  category: Category;
  fallbackImage?: string;
  fallbackLqip?: string;
  index: number;
  isLastOdd: boolean;
  prefersReducedMotion: boolean;
  ease: readonly [number, number, number, number];
}

function CategoryCard({
  category,
  fallbackImage,
  fallbackLqip,
  index,
  isLastOdd,
  prefersReducedMotion,
  ease,
}: CategoryCardProps) {
  const [imgError, setImgError] = useState(false);

  const activeImage = category.image || fallbackImage;
  const activeLqip = category.lqip || fallbackLqip;
  const hasImage = Boolean(activeImage && !imgError);

  return (
    <m.div
      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.05, ease }}
      className={isLastOdd ? "col-span-2 sm:col-span-1" : undefined}
    >
      <Link
        href={`/v2/shop?category=${encodeURIComponent(category.slug)}`}
        aria-label={`Explore ${category.title} collection`}
        className={cn(
          "group block relative bg-[var(--image-bg,#EBE5DC)] overflow-hidden rounded-[2px] border border-[#E2DBD0] hover:border-[#C9A84C]/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A] transition-colors",
          isLastOdd ? "aspect-[16/9] sm:aspect-[4/5]" : "aspect-[4/5]"
        )}
      >
        {hasImage ? (
          <>
            <Image
              src={activeImage!}
              alt={category.title}
              fill
              quality={75}
              placeholder={activeLqip ? "blur" : "empty"}
              blurDataURL={activeLqip}
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              onError={() => setImgError(true)}
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
            {/* Subtle bottom gradient for image cards */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent z-10" />

            <div className="absolute inset-x-0 bottom-0 p-3 sm:p-6 2xl:p-8 z-20 flex flex-col justify-end text-[#F5F0E8] gap-1 sm:gap-0">
              <span className="text-[0.75rem] sm:text-[0.8125rem] uppercase tracking-[0.05em] sm:tracking-[0.09375rem] text-[#C9A84C] font-medium truncate whitespace-nowrap block max-w-full hidden min-[360px]:block v2-creations-count">
                {category.productCount ? `${category.productCount} Creations` : "Curated Series"}
              </span>
              <h3 className="font-heading text-[clamp(0.9rem,4.2vw,1.15rem)] sm:text-base lg:text-lg 2xl:text-xl uppercase tracking-[0.04em] sm:tracking-[0.1em] font-semibold text-[#F5F0E8] mt-0.5 sm:mt-1 group-hover:text-[#C9A84C] transition-colors leading-[1.15] [overflow-wrap:anywhere] max-w-full">
                {renderSafeHeadingText(category.title)}
              </h3>
            </div>
          </>
        ) : (
          /* Neutral Tile fallback if neither category image nor product image exists */
          <div className="w-full h-full flex flex-col justify-between p-3 sm:p-7 2xl:p-9 bg-[#EBE5DC] select-none">
            {/* Top brand header */}
            <div className="flex items-center justify-between border-b border-[#D8D0C3] pb-2 sm:pb-3">
              <span className="text-[0.75rem] sm:text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] font-semibold truncate">
                VELVRA ATELIER
              </span>
              <span className="text-[0.75rem] sm:text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#8A6D1F] font-mono font-semibold">
                {`0${index + 1}`}
              </span>
            </div>

            {/* Center category title */}
            <div className="text-center py-2 sm:py-6">
              <h3 className="font-heading text-[clamp(0.9rem,4.2vw,1.15rem)] sm:text-xl 2xl:text-2xl uppercase tracking-[0.04em] sm:tracking-[0.15em] font-bold text-[#0A0A0A] group-hover:text-[#8A6D1F] transition-colors leading-[1.15] [overflow-wrap:anywhere]">
                {renderSafeHeadingText(category.title)}
              </h3>
              <p className="text-[0.75rem] sm:text-[0.8125rem] text-[#55504A] tracking-[0.05em] sm:tracking-[0.09375rem] uppercase mt-1 sm:mt-2 font-medium truncate whitespace-nowrap block max-w-full hidden min-[360px]:block v2-creations-count">
                {category.productCount ? `${category.productCount} Creations Available` : "Exclusive Selection"}
              </p>
            </div>

            {/* Bottom action bar */}
            <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-[#D8D0C3] text-[0.75rem] sm:text-[0.8125rem] uppercase tracking-[0.05em] sm:tracking-[0.09375rem] text-[#141414] font-medium group-hover:text-[#8A6D1F] transition-colors">
              <span>Explore Series</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[#8A6D1F]" />
            </div>
          </div>
        )}
      </Link>
    </m.div>
  );
}
