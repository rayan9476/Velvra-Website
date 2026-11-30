"use client";

import React from "react";
import Link from "next/link";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function BrandStorySection() {
  const prefersReducedMotion = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <LazyMotion features={domAnimation}>
      <section className="v2-section-spacing bg-[#F5F0E8] overflow-hidden border-b border-[#E2DBD0]">
        <div className="v2-container">
          <m.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, ease }}
            className="max-w-[75ch] mx-auto text-center space-y-6"
          >
            <div className="space-y-2">
              <span
                className="v2-label uppercase font-semibold block"
                style={{ color: "#8A6D1F" }}
              >
                Quiet Luxury and Craft
              </span>
              <h2 className="v2-section-title font-heading uppercase text-[#141414] font-bold leading-tight">
                Form, Restraint, and Permanent Beauty
              </h2>
            </div>

            {/* Centered large serif paragraph, no product photo */}
            <p className="font-serif italic text-lg sm:text-xl lg:text-2xl text-[#141414] font-normal leading-relaxed">
              &ldquo;Founded on the conviction that true elegance whispers, VELVRA
              creates garments defined by architectural tailoring, tactile ease,
              and enduring natural textiles—rejecting seasonal excess in pursuit
              of timeless form.&rdquo;
            </p>

            <div className="pt-4 flex justify-center">
              <Link
                href="/v2/shop"
                className="inline-flex items-center gap-2 text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#141414] hover:text-[#8A6D1F] group transition-colors"
              >
                <span>Explore Atelier</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5 text-[#8A6D1F]" />
              </Link>
            </div>
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
