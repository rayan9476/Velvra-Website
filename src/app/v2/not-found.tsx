import * as React from "react";
import Link from "next/link";
import { Compass, ArrowRight } from "lucide-react";
import { Button } from "@/components/v2/ui/button";

export const metadata = {
  title: "Page Not Found — VELVRA",
  description: "The page you are looking for cannot be found.",
};

export default function V2NotFound() {
  return (
    <div className="flex-1 w-full bg-[#F5F0E8] text-[#141414] flex flex-col items-center justify-center v2-page-top px-4 sm:px-6">
      <div className="w-full max-w-lg my-auto bg-white border border-[#E2DBD0] rounded-[2px] p-8 sm:p-12 text-center shadow-xs space-y-6">
        <div className="inline-flex p-4 bg-[#F5F0E8] text-[#8A6D1F] rounded-full">
          <Compass className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="text-[0.75rem] sm:text-[0.8125rem] uppercase tracking-[0.1875rem] font-semibold text-[#8A6D1F] block">
            404 Error
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl uppercase tracking-[0.125rem] font-light text-[#141414]">
            Page Not Found
          </h1>
          <p className="text-[0.9375rem] text-[#55504A] leading-relaxed max-w-sm mx-auto">
            The page or collection you are seeking may have moved or is no longer available.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/v2/shop" className="w-full sm:w-auto">
            <Button
              variant="luxury"
              className="w-full sm:w-auto min-h-[44px] uppercase tracking-[0.125rem] text-[0.8125rem]"
            >
              Discover Shop
              <ArrowRight className="w-4 h-4 ml-1.5" aria-hidden="true" />
            </Button>
          </Link>
          <Link href="/v2" className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="w-full sm:w-auto min-h-[44px] uppercase tracking-[0.125rem] text-[0.8125rem]"
            >
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
