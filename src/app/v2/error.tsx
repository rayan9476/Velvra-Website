"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/v2/ui/button";

export default function V2Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Log unexpected runtime error without exposing stack to user
    console.error("V2 Client Error:", error);
  }, [error]);

  return (
    <div className="flex-1 w-full bg-[#F5F0E8] text-[#141414] flex flex-col items-center justify-center v2-page-top px-4 sm:px-6">
      <div className="w-full max-w-lg my-auto bg-white border border-[#E2DBD0] rounded-[2px] p-8 sm:p-12 text-center shadow-xs space-y-6">
        <div className="inline-flex p-4 bg-red-50 text-red-600 rounded-full">
          <AlertCircle className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="text-[0.75rem] sm:text-[0.8125rem] uppercase tracking-[0.1875rem] font-semibold text-red-700 block">
            Unexpected Exception
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl uppercase tracking-[0.125rem] font-light text-[#141414]">
            Something Went Wrong
          </h1>
          <p className="text-[0.9375rem] text-[#55504A] leading-relaxed max-w-sm mx-auto">
            An unforeseen error occurred while rendering this view. Our concierges have been alerted.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            type="button"
            variant="luxury"
            onClick={() => reset()}
            className="w-full sm:w-auto min-h-[44px] uppercase tracking-[0.125rem] text-[0.8125rem]"
          >
            <RotateCcw className="w-4 h-4 mr-2" aria-hidden="true" />
            Try Again
          </Button>

          <Link href="/v2" className="w-full sm:w-auto">
            <Button
              type="button"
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
