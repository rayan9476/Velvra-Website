import React from "react";

export default function ProductLoading() {
  return (
    <div className="flex-1 v2-container v2-page-top animate-pulse">
      {/* Two-column layout skeleton */}
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-16 items-start">
        {/* Gallery skeleton */}
        <div className="w-full lg:w-[58%] shrink-0 flex flex-col-reverse lg:flex-row gap-4">
          <div className="flex lg:flex-col gap-2.5 w-full lg:w-20">
            <div className="aspect-[4/5] w-16 sm:w-20 bg-[#E2DBD0] rounded-[2px]" />
            <div className="aspect-[4/5] w-16 sm:w-20 bg-[#E2DBD0] rounded-[2px]" />
          </div>
          <div className="aspect-[4/5] w-full bg-[#EBE5DC] border border-[#E2DBD0] rounded-[2px]" />
        </div>

        {/* Details skeleton */}
        <div className="w-full lg:flex-1 space-y-6">
          <div className="h-3 w-32 bg-[#E2DBD0] rounded-none" />
          <div className="h-8 sm:h-10 w-3/4 bg-[#E2DBD0] rounded-none" />
          <div className="h-6 w-24 bg-[#E2DBD0] rounded-none" />
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full bg-[#E2DBD0] rounded-none" />
            <div className="h-4 w-5/6 bg-[#E2DBD0] rounded-none" />
          </div>
          <div className="space-y-3 pt-4">
            <div className="h-4 w-20 bg-[#E2DBD0] rounded-none" />
            <div className="flex gap-2">
              <div className="w-8 h-8 rounded-full bg-[#E2DBD0]" />
              <div className="w-8 h-8 rounded-full bg-[#E2DBD0]" />
            </div>
          </div>
          <div className="h-12 w-full bg-[#E2DBD0] rounded-none mt-6" />
        </div>
      </div>
    </div>
  );
}
