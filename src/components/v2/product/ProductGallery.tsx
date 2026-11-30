"use client";

import React, { useState, useRef, useCallback } from "react";
import Image from "next/image";
import type { ProductImage } from "@/types/v2";
import { cn } from "@/lib/v2/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/v2/ui/dialog";
import { Maximize2 } from "lucide-react";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  // Safe image list with fallback
  const safeImages = images.length > 0
    ? images
    : [{ url: "/images/placeholder.svg", alt: productName }];

  const currentImage = safeImages[selectedIndex] || safeImages[0];

  // Touch swipe handling for mobile
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0]?.clientX ?? null;
    if (touchEndX === null) return;

    const diff = touchStartX.current - touchEndX;
    const swipeThreshold = 40;

    if (diff > swipeThreshold && selectedIndex < safeImages.length - 1) {
      // Swiped left -> next image
      setSelectedIndex((prev) => prev + 1);
    } else if (diff < -swipeThreshold && selectedIndex > 0) {
      // Swiped right -> prev image
      setSelectedIndex((prev) => prev - 1);
    }

    touchStartX.current = null;
  };

  const openZoom = useCallback(() => {
    setIsZoomOpen(true);
  }, []);

  return (
    <div className="w-full flex flex-col-reverse lg:flex-row gap-4 lg:gap-6">
      {/* Thumbnails: Vertical strip on desktop, horizontal scroll on mobile */}
      {safeImages.length > 1 && (
        <div
          role="tablist"
          aria-label="Product thumbnails"
          className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-y-auto lg:max-h-[640px] no-scrollbar py-1 lg:py-0 w-full lg:w-20 shrink-0"
        >
          {safeImages.map((img, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Select view ${idx + 1} of ${safeImages.length}`}
                onClick={() => setSelectedIndex(idx)}
                className={cn(
                  "relative aspect-[4/5] w-16 sm:w-20 shrink-0 bg-[var(--image-bg,#EBE5DC)] rounded-[2px] overflow-hidden border transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#141414]",
                  isSelected
                    ? "border-[#141414] ring-1 ring-[#141414]"
                    : "border-[#E2DBD0] hover:border-[#141414]/50 opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={img.url}
                  alt={img.alt || `${productName} view ${idx + 1}`}
                  fill
                  sizes="80px"
                  placeholder={img.lqip ? "blur" : "empty"}
                  blurDataURL={img.lqip}
                  className="object-cover mix-blend-multiply"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Main 4:5 Image */}
      <div
        className="relative aspect-[4/5] w-full bg-[var(--image-bg,#EBE5DC)] rounded-[2px] border border-[#E2DBD0] overflow-hidden group select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {currentImage?.url ? (
          <Image
            src={currentImage.url}
            alt={currentImage.alt || productName}
            fill
            priority={selectedIndex === 0}
            sizes="(max-width: 1024px) 100vw, 58vw"
            placeholder={currentImage.lqip ? "blur" : "empty"}
            blurDataURL={currentImage.lqip}
            className="object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-105 cursor-zoom-in"
            onClick={openZoom}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-center p-6 bg-[var(--image-bg,#EBE5DC)]">
            <span className="font-heading text-sm uppercase tracking-widest text-[#55504A]">
              VELVRA
            </span>
          </div>
        )}

        {/* Click to zoom button trigger */}
        <button
          type="button"
          onClick={openZoom}
          aria-label="Zoom in image"
          className="absolute bottom-3 right-3 p-2 bg-[#F5F0E8]/90 hover:bg-[#F5F0E8] text-[#141414] border border-[#E2DBD0] rounded-[2px] transition-all opacity-80 group-hover:opacity-100 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#141414] cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        {/* Multiple image indicator pill for mobile */}
        {safeImages.length > 1 && (
          <div className="absolute top-3 right-3 lg:hidden px-2 py-0.5 bg-[#141414]/70 text-[#FAF8F5] text-[0.75rem] font-medium tracking-wider rounded-[2px] backdrop-blur-[2px]">
            {selectedIndex + 1} / {safeImages.length}
          </div>
        )}
      </div>

      {/* Zoom Lightbox Dialog */}
      <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
        <DialogContent className="max-w-4xl bg-[#F5F0E8] border border-[#E2DBD0] rounded-[2px] overflow-hidden" innerClassName="p-2 sm:p-4">
          <DialogTitle className="sr-only">
            {productName} - Zoomed View
          </DialogTitle>
          <div className="relative aspect-[4/5] w-full max-h-[82vh] bg-[var(--image-bg,#EBE5DC)] rounded-[2px] overflow-hidden">
            {currentImage?.url && (
              <Image
                src={currentImage.url}
                alt={currentImage.alt || productName}
                fill
                sizes="(max-width: 1200px) 90vw, 1000px"
                className="object-contain mix-blend-multiply"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
