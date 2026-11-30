import React from "react";
import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="flex-1 v2-container pt-32 sm:pt-40 pb-20">
      <div className="py-20 text-center space-y-6 max-w-xl mx-auto">
        <span className="text-[0.8125rem] uppercase tracking-[0.12em] font-semibold text-[#8A6D1F]">
          Product Not Found
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl uppercase tracking-[0.06em] text-[#141414] font-medium">
          Creation Unavailable
        </h1>
        <p className="text-[0.9375rem] text-[#55504A] leading-relaxed">
          The requested product could not be located in our collections or has been retired.
        </p>
        <div className="pt-4 flex items-center justify-center gap-4">
          <Link
            href="/v2/shop"
            className="inline-flex items-center justify-center h-12 px-8 border border-[#141414] bg-[#141414] text-[#FAF8F5] hover:bg-[#222222] text-[0.8125rem] uppercase tracking-[0.12em] font-medium transition-colors"
          >
            Explore Shop
          </Link>
          <Link
            href="/v2"
            className="inline-flex items-center justify-center h-12 px-8 border border-[#E2DBD0] bg-transparent text-[#141414] hover:border-[#141414] text-[0.8125rem] uppercase tracking-[0.12em] font-medium transition-colors"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
