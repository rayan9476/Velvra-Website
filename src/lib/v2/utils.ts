import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | string): string {
  const num = typeof price === "number" ? price : parseFloat(String(price));
  if (isNaN(num)) return "Rs. 0";
  return `Rs. ${new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 0,
  }).format(Math.round(num))}`;
}

export function getSafeRedirect(
  redirectParam: string | null | undefined,
  fallback: string = "/v2"
): string {
  if (!redirectParam || typeof redirectParam !== "string") return fallback;
  const trimmed = redirectParam.trim();
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\") &&
    !trimmed.includes("://") &&
    !trimmed.toLowerCase().startsWith("javascript:")
  ) {
    return trimmed;
  }
  return fallback;
}

/**
 * Renders heading text safely with Integral CF demo font limitations.
 * Characters like &, (, ), and similar glyphs not present in Integral CF demo
 * are wrapped in a span using the body font to prevent missing glyph boxes ("≚").
 */
export function renderSafeHeadingText(text: string | null | undefined): React.ReactNode {
  if (!text) return text;
  if (!/[&()]/.test(text)) return text;
  const parts = text.split(/([&()])/g);
  return parts.map((part, i) =>
    /[&()]/.test(part)
      ? React.createElement("span", { key: i, className: "font-body font-normal" }, part)
      : part
  );
}
