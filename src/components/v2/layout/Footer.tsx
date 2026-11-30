"use client";

import React, { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { FieldError } from "@/components/v2/ui/field-error";
import type { Category } from "@/types/v2";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

interface FooterProps {
  categories?: Category[];
}

export function Footer({ categories = [] }: FooterProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const result = newsletterSchema.safeParse({ email });
    if (!result.success) {
      const issue = result.error.issues[0]?.message || "Invalid email";
      setError(issue);
      toast.error(issue);
      return;
    }

    setIsSubmitted(true);
    toast.success("Thank you for subscribing to the VELVRA newsletter.");
    setEmail("");
  };

  return (
    <footer className="bg-[#141414] text-[#E8E3DB] border-t border-[#222222] selection:bg-[#C9A84C] selection:text-black">
      <div className="v2-container pt-16 pb-12">
        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-12 xl:gap-8 pb-16 border-b border-[#222222]">
          {/* Column 1: Brand Statement (lg:col-span-4) */}
          <div className="xl:col-span-4 space-y-4">
            <Link
              href="/v2"
              className="font-heading text-xl lg:text-2xl font-bold tracking-[0.25em] uppercase text-[#FAF8F5] hover:text-[#FFFFFF] hover:underline decoration-1 underline-offset-4 transition-colors inline-block"
            >
              VELVRA
            </Link>
            <p className="text-[#C9A84C] text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium">
              Elegance Redefined
            </p>
            <p className="text-[#E8E3DB] text-[0.9375rem] leading-relaxed max-w-sm font-normal">
              Crafted with bespoke textiles, architectural silhouettes, and
              quiet luxury. Designed for those who seek timeless distinction.
            </p>
          </div>

          {/* Column 2: Shop Links (lg:col-span-2) */}
          <div className="xl:col-span-2 space-y-4">
            <h4 className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#FAF8F5]">
              Collection
            </h4>
            <ul className="space-y-2.5 text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#E8E3DB]">
              <li>
                <Link
                  href="/v2/shop"
                  className="hover:text-[#FFFFFF] hover:underline decoration-1 underline-offset-4 inline-block transition-colors"
                >
                  All Items
                </Link>
              </li>
              {categories.slice(0, 5).map((category) => (
                <li key={category._id || category.slug}>
                  <Link
                    href={`/v2/shop?category=${encodeURIComponent(category.slug)}`}
                    className="hover:text-[#FFFFFF] hover:underline decoration-1 underline-offset-4 inline-block transition-colors"
                  >
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Account Links (lg:col-span-2) */}
          <div className="xl:col-span-2 space-y-4">
            <h4 className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#FAF8F5]">
              Client Care
            </h4>
            <ul className="space-y-2.5 text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#E8E3DB]">
              <li>
                <Link
                  href="/v2/login"
                  className="hover:text-[#FFFFFF] hover:underline decoration-1 underline-offset-4 inline-block transition-colors"
                >
                  Account Login
                </Link>
              </li>
              <li>
                <Link
                  href="/v2/account/orders"
                  className="hover:text-[#FFFFFF] hover:underline decoration-1 underline-offset-4 inline-block transition-colors"
                >
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link
                  href="/v2/cart"
                  className="hover:text-[#FFFFFF] hover:underline decoration-1 underline-offset-4 inline-block transition-colors"
                >
                  Shopping Bag
                </Link>
              </li>
            </ul>

            <div className="pt-2">
              <h5 className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#CFC9BF]">
                Payment Accepted
              </h5>
              <p className="text-[0.8125rem] text-[#CFC9BF] mt-1 tracking-wide font-normal">
                Card, JazzCash, Cash on Delivery
              </p>
            </div>
          </div>

          {/* Column 4: Newsletter Subscription (lg:col-span-4) */}
          <div className="xl:col-span-4 space-y-4">
            <h4 className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#FAF8F5]">
              Newsletter
            </h4>
            <p className="text-[0.9375rem] text-[#E8E3DB] font-normal leading-relaxed">
              Receive private invitations, seasonal editorials, and early access
              to archival releases.
            </p>

            <form
              onSubmit={handleSubscribe}
              className="space-y-2 pt-1"
              noValidate
            >
              <div className="relative flex items-center">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address for newsletter"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "newsletter-error" : undefined}
                  className="v2-footer-newsletter-input w-full bg-[#1F1F1F] border border-[#4A4A4A] text-[#FAF8F5] text-[0.9375rem] h-12 px-3.5 pr-12 rounded-[2px] placeholder:text-[#B8B2A8] focus:outline-none focus:border-[#FAF8F5] transition-colors"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="absolute right-0.5 top-0.5 bottom-0.5 w-11 h-11 bg-transparent text-[#FAF8F5] hover:text-[#FFFFFF] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAF8F5] flex items-center justify-center rounded-[2px]"
                >
                  <ArrowRight className="w-4 h-4 text-[#FAF8F5]" />
                </button>
              </div>

              <FieldError
                id="newsletter-error"
                message={error}
                className="text-[#FF8A80] [&_svg]:text-[#FF8A80]"
              />

              {isSubmitted && !error && (
                <div className="flex items-center gap-1.5 text-emerald-400 text-[0.8125rem] tracking-wide font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>You have been subscribed.</span>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[0.8125rem] text-[#CFC9BF] uppercase tracking-[0.09375rem] font-normal">
          <p>© {new Date().getFullYear()} VELVRA. All rights reserved.</p>
          <p className="text-[0.8125rem] tracking-[0.09375rem] text-[#CFC9BF] font-normal">
            Architectural Fashion and Tailoring
          </p>
        </div>
      </div>
    </footer>
  );
}
