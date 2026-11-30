import React from "react";

export default function ShopLoading() {
  return (
    <div className="flex-1 v2-container v2-page-top">
      {/* Header Skeleton */}
      <div className="border-b border-[#E2DBD0] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 animate-pulse">
        <div className="space-y-2">
          <div className="h-3 w-20 bg-[#E2DBD0] rounded-none" />
          <div className="h-8 sm:h-12 w-48 bg-[#E2DBD0] rounded-none" />
        </div>
        <div className="h-4 w-28 bg-[#E2DBD0] rounded-none" />
      </div>

      {/* Filter Bar Skeleton */}
      <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2DBD0] pb-4 mb-8 animate-pulse">
        <div className="flex gap-4">
          <div className="h-6 w-12 bg-[#E2DBD0] rounded-none" />
          <div className="h-6 w-16 bg-[#E2DBD0] rounded-none" />
          <div className="h-6 w-20 bg-[#E2DBD0] rounded-none" />
          <div className="h-6 w-16 bg-[#E2DBD0] rounded-none" />
        </div>
        <div className="h-8 w-36 bg-[#E2DBD0] rounded-none" />
      </div>

      {/* Product Grid Skeleton: 2 cols on mobile, 3 on md, 4 from xl */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col space-y-3 animate-pulse">
            <div className="aspect-[3/4] w-full bg-[#EBE5DC] border border-[#E2DBD0] rounded-[2px]" />
            <div className="space-y-2 pt-1">
              <div className="h-3 w-16 bg-[#E2DBD0] rounded-none" />
              <div className="h-4 w-3/4 bg-[#E2DBD0] rounded-none" />
              <div className="h-4 w-20 bg-[#E2DBD0] rounded-none" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
