"use client";

import React from "react";
import type { Product } from "@/types/v2";

interface FeaturedProductSectionProps {
  product?: Product | null;
}

// Deprecated: Featured Product section removed as per v2 specifications
export function FeaturedProductSection({ product }: FeaturedProductSectionProps) {
  if (!product) return null;
  return null;
}
