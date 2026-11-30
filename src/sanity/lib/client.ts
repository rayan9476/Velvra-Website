import { createClient } from "next-sanity";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01";

/**
 * Public, read-only Sanity client for fetching data in Server and Client components.
 * Uses the Sanity CDN for fast, edge-cached reads.
 */
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: "published",
  stega: false,
});

/**
 * Wrapper for Next.js fetch revalidation with cache tags and custom TTL.
 */
export async function sanityFetch<T>({
  query,
  params = {},
  revalidate = 60,
  tags = [],
}: {
  query: string;
  params?: Record<string, unknown>;
  revalidate?: number | false;
  tags?: string[];
}): Promise<T> {
  // If projectId is not yet configured, fail gracefully without throwing a hard crash during build
  if (!projectId) {
    console.warn("NEXT_PUBLIC_SANITY_PROJECT_ID is not configured. Returning empty response.");
    return ([] as unknown) as T;
  }

  return client.fetch<T>(query, params, {
    next: {
      revalidate,
      tags,
    },
  });
}
