import { createImageUrlBuilder } from "@sanity/image-url";
import { projectId, dataset } from "./client";

// Build image builder from project configuration
const builder = projectId && dataset
  ? createImageUrlBuilder({ projectId, dataset })
  : null;

export const DEFAULT_PLACEHOLDER_IMAGE = "/placeholder-product.png";

/**
 * Image URL helper for Sanity image references and assets.
 * Returns null if the source is falsy or cannot be parsed.
 */
export function urlFor(source: unknown) {
  if (!source || !builder) {
    return null;
  }
  try {
    return builder.image(source as Parameters<NonNullable<typeof builder>["image"]>[0]);
  } catch (error) {
    console.warn("Failed to generate Sanity image URL:", error);
    return null;
  }
}

/**
 * Safe image URL resolver with fallback placeholder.
 */
export function resolveImageUrl(source: unknown, fallback = DEFAULT_PLACEHOLDER_IMAGE): string {
  if (!source) return fallback;
  if (typeof source === "string") return source;

  // If already an object with direct url string
  if (
    typeof source === "object" &&
    source !== null &&
    "url" in source &&
    typeof (source as { url: unknown }).url === "string"
  ) {
    return (source as { url: string }).url;
  }

  const urlObj = urlFor(source);
  if (!urlObj) return fallback;

  try {
    return urlObj.auto("format").fit("max").url() || fallback;
  } catch {
    return fallback;
  }
}
