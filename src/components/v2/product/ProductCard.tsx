"use client";

import React, { useState, memo } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/v2";
import { formatPrice } from "@/lib/v2/utils";
import { Badge } from "@/components/v2/ui/badge";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

function ProductCardComponent({ product, priority = false }: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const [hoverImageError, setHoverImageError] = useState(false);

  const primaryImageObj = product.images?.[0];
  const primaryImage = primaryImageObj?.url;
  const primaryLqip = primaryImageObj?.lqip;

  const secondaryImageObj = product.images?.[1];
  const secondaryImage = secondaryImageObj?.url;
  const secondaryLqip = secondaryImageObj?.lqip;

  const hasSecondImage = Boolean(
    secondaryImage && secondaryImage !== primaryImage && !hoverImageError
  );

  const isSoldOut = product.stock <= 0;
  const hasDiscount = Boolean(
    product.compareAtPrice && product.compareAtPrice > product.price
  );

  const showPlaceholder = imageError || !primaryImage;

  return (
    <Link
      href={`/v2/product/${encodeURIComponent(product.slug || product._id)}`}
      aria-label={`View ${product.name}`}
      className="group flex flex-col focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A] rounded-[2px]"
    >
      {/* 3:4 Aspect Ratio Image Container with var(--image-bg) and mix-blend-multiply */}
      <div className="relative aspect-[3/4] w-full bg-[var(--image-bg,#EBE5DC)] overflow-hidden rounded-[2px] border border-[#E2DBD0]">
        {/* Badges Container */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-20 flex flex-col gap-1 sm:gap-1.5">
          {hasDiscount && !isSoldOut && (
            <Badge
              variant="gold"
              className="px-1.5 py-0.5 sm:px-2 text-[0.75rem] sm:text-[0.8125rem] font-semibold tracking-[0.06em] sm:tracking-[0.09375rem] select-none"
            >
              Sale
            </Badge>
          )}
          {isSoldOut && (
            <Badge
              variant="default"
              className="bg-[#141414] text-white px-1.5 py-0.5 sm:px-2 text-[0.75rem] sm:text-[0.8125rem] font-semibold tracking-[0.06em] sm:tracking-[0.09375rem] select-none"
            >
              Sold Out
            </Badge>
          )}
        </div>

        {/* Primary Image or Clean Neutral Placeholder Tile */}
        {showPlaceholder ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center select-none bg-[var(--image-bg,#EBE5DC)]">
            <span className="font-heading text-[0.8125rem] tracking-[0.12em] uppercase text-[#55504A] font-semibold">
              VELVRA
            </span>
            <span className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#55504A] mt-1.5 line-clamp-1 max-w-[85%]">
              {product.name}
            </span>
          </div>
        ) : (
          <div className="relative w-full h-full">
            <Image
              src={primaryImage}
              alt={primaryImageObj?.alt || product.name || "Product image"}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
              quality={75}
              placeholder={primaryLqip ? "blur" : "empty"}
              blurDataURL={primaryLqip}
              onError={() => setImageError(true)}
              className={`object-cover mix-blend-multiply transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 ${
                hasSecondImage ? "group-hover:opacity-0" : ""
              }`}
            />

            {/* Secondary Image on Hover */}
            {hasSecondImage && secondaryImage && (
              <Image
                src={secondaryImage}
                alt={secondaryImageObj?.alt || product.name || "Product alternate image"}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                quality={75}
                placeholder={secondaryLqip ? "blur" : "empty"}
                blurDataURL={secondaryLqip}
                onError={() => setHoverImageError(true)}
                className="object-cover mix-blend-multiply absolute inset-0 opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            )}
          </div>
        )}

        {/* Sold out overlay */}
        {isSoldOut && (
          <div className="absolute inset-0 bg-[#F5F0E8] opacity-50 pointer-events-none" />
        )}
      </div>

      {/* Product Information */}
      <div className="pt-3 pb-1 sm:pt-3.5 flex flex-col space-y-1">
        {product.category && (
          <span className="text-[0.75rem] sm:text-[0.8125rem] uppercase tracking-[0.06em] sm:tracking-[0.09375rem] font-medium text-[#55504A] truncate block max-w-full">
            {product.category.title}
          </span>
        )}

        <h3 className="text-[0.875rem] font-medium tracking-[0.02em] text-[#141414] group-hover:text-[#8A6D1F] transition-colors line-clamp-2 min-h-[2.5em] leading-[1.25] sm:min-h-0 sm:line-clamp-none sm:truncate">
          {product.name}
        </h3>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-0.5 sm:flex-nowrap sm:items-center sm:gap-2">
          <span className="text-[0.875rem] font-semibold text-[#141414] whitespace-nowrap">
            {formatPrice(product.price)}
          </span>

          {hasDiscount && product.compareAtPrice && (
            <span className="text-[0.8125rem] text-[#55504A] line-through whitespace-nowrap">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export const ProductCard = memo(ProductCardComponent);
