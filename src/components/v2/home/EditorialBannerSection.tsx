"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/v2/ui/button";

export function EditorialBannerSection() {
  const [imageError, setImageError] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  const editorialImage =
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=3840&auto=format&fit=crop";

  return (
    <LazyMotion features={domAnimation}>
      <section className="bg-[#141414] text-[#E8E3DB] overflow-hidden border-b border-[#222222]">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[36.25rem]">
          {/* Image Half (6 cols) */}
          <div className="lg:col-span-6 relative min-h-[23.75rem] lg:min-h-full w-full bg-[#141414] overflow-hidden">
            {!imageError ? (
              <Image
                src={editorialImage}
                alt="VELVRA Haute Couture Editorial"
                fill
                quality={75}
                sizes="(max-width: 1024px) 100vw, 50vw"
                style={{ objectPosition: "center 30%" }}
                onError={() => setImageError(true)}
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#141414]">
                <span className="font-heading text-sm uppercase tracking-[0.3em] text-[#C9A84C]">
                  VELVRA EDITORIAL
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent lg:hidden" />
          </div>

          {/* Text Half (6 cols) */}
          <m.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, ease }}
            className="lg:col-span-6 flex flex-col justify-center px-8 sm:px-14 lg:px-16 2xl:px-24 py-16 lg:py-24 space-y-6"
          >
            <span className="v2-label uppercase text-[#C9A84C] font-semibold block">
              Editorial Perspective
            </span>

            <h2 className="v2-section-title font-heading uppercase text-[#FAF8F5] font-bold leading-tight">
              Bespoke Silhouettes and Enduring Character
            </h2>

            <p className="v2-body text-[#E8E3DB] font-normal leading-relaxed max-w-lg">
              Every creation is built upon precision patternmaking and tactile distinction.
              We believe a garment should not overpower the wearer, but elevate their natural presence.
            </p>

            <div className="pt-4">
              <Link href="/v2/shop">
                <Button
                  variant="gold"
                  size="lg"
                  className="min-w-[13.75rem] text-[0.8125rem] tracking-[0.09375rem] uppercase font-semibold hover:brightness-105"
                >
                  <span>Explore The Shop</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
