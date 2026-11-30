import { groq } from "next-sanity";
import { sanityFetch } from "./client";
import { resolveImageUrl, DEFAULT_PLACEHOLDER_IMAGE } from "./image";
import type { Product, Category, ProductImage, ProductColor } from "@/types/v2";

/**
 * Base GROQ projection for product documents
 */
export const PRODUCT_PROJECTION = groq`
  _id,
  sqlId,
  name,
  "slug": slug.current,
  price,
  compareAtPrice,
  "images": coalesce(
    images[]{
      "url": coalesce(asset->url, url),
      "alt": coalesce(alt, asset->altText, ^.name, "Product image"),
      "lqip": asset->metadata.lqip
    },
    [
      {
        "url": coalesce(image.asset->url, image, "${DEFAULT_PLACEHOLDER_IMAGE}"),
        "alt": coalesce(image.alt, name, "Product image"),
        "lqip": image.asset->metadata.lqip
      }
    ]
  ),
  "category": category->{
    _id,
    title,
    "slug": slug.current
  },
  description,
  sizes,
  colors,
  stock,
  featured,
  bestSeller
`;

/**
 * GROQ query: All products with optional filtering and sorting
 */
export const ALL_PRODUCTS_QUERY = groq`
  *[_type == "product" && (!defined($categorySlug) || category->slug.current == $categorySlug)]
  | order(_createdAt desc)
  [0...$limit] {
    ${PRODUCT_PROJECTION}
  }
`;

/**
 * GROQ query: Single product by slug
 */
export const PRODUCT_BY_SLUG_QUERY = groq`
  *[_type == "product" && slug.current == $slug][0] {
    ${PRODUCT_PROJECTION}
  }
`;

/**
 * GROQ query: Featured products
 */
export const FEATURED_PRODUCTS_QUERY = groq`
  *[_type == "product" && featured == true]
  | order(_createdAt desc)
  [0...$limit] {
    ${PRODUCT_PROJECTION}
  }
`;

/**
 * GROQ query: Best seller products
 */
export const BEST_SELLER_PRODUCTS_QUERY = groq`
  *[_type == "product" && (bestSeller == true || bestseller == true)]
  | order(_createdAt desc)
  [0...$limit] {
    ${PRODUCT_PROJECTION}
  }
`;

/**
 * GROQ query: All categories
 */
export const ALL_CATEGORIES_QUERY = groq`
  *[_type == "category"]
  | order(title asc) {
    _id,
    title,
    "slug": slug.current,
    "image": coalesce(image.asset->url, image),
    "lqip": image.asset->metadata.lqip,
    description,
    "productCount": count(*[_type == "product" && references(^._id)])
  }
`;

/**
 * Normalizes any raw product response from Sanity into a safe, strictly typed Product object.
 * Guarantees fallbacks for missing images, invalid numbers, and empty arrays.
 */
export function normalizeProduct(raw: unknown): Product {
  if (!raw || typeof raw !== "object") {
    return {
      _id: "",
      sqlId: null,
      name: "Unknown Product",
      slug: "",
      price: 0,
      compareAtPrice: null,
      images: [{ url: DEFAULT_PLACEHOLDER_IMAGE, alt: "Product placeholder" }],
      category: null,
      description: "",
      sizes: [],
      colors: [],
      stock: 0,
      featured: false,
      bestSeller: false,
    };
  }

  const r = raw as Record<string, unknown>;

  // 1. Normalize images
  const images: ProductImage[] = [];
  if (Array.isArray(r.images) && r.images.length > 0) {
    for (const item of r.images) {
      if (typeof item === "string" && item.trim()) {
        images.push({ url: item.trim(), alt: typeof r.name === "string" ? r.name : "Product image" });
      } else if (item && typeof item === "object") {
        const itemObj = item as Record<string, unknown>;
        const url = resolveImageUrl(itemObj.url || itemObj.asset || itemObj);
        const lqip = typeof itemObj.lqip === "string" ? itemObj.lqip : undefined;
        images.push({
          url: url || DEFAULT_PLACEHOLDER_IMAGE,
          alt: typeof itemObj.alt === "string" ? itemObj.alt : (typeof r.name === "string" ? r.name : "Product image"),
          lqip,
        });
      }
    }
  }

  // Fallback to single image field if images array was empty
  if (images.length === 0 && r.image) {
    const singleUrl = resolveImageUrl(r.image);
    const lqip = typeof r.lqip === "string" ? r.lqip : undefined;
    images.push({
      url: singleUrl || DEFAULT_PLACEHOLDER_IMAGE,
      alt: typeof r.name === "string" ? r.name : "Product image",
      lqip,
    });
  }

  // Final fallback if no images found
  if (images.length === 0) {
    images.push({
      url: DEFAULT_PLACEHOLDER_IMAGE,
      alt: typeof r.name === "string" ? r.name : "Product placeholder",
    });
  }

  // 2. Normalize colors
  const colors: ProductColor[] = [];
  if (Array.isArray(r.colors)) {
    for (const c of r.colors) {
      if (typeof c === "string") {
        colors.push({ name: c, hex: "#000000" });
      } else if (c && typeof c === "object") {
        const colorObj = c as Record<string, unknown>;
        colors.push({
          name: String(colorObj.name || "Default"),
          hex: String(colorObj.hex || "#000000"),
        });
      }
    }
  }

  // 3. Normalize sizes
  const sizes: string[] = Array.isArray(r.sizes)
    ? (r.sizes.filter((s: unknown) => typeof s === "string") as string[])
    : [];

  // 4. Normalize category
  let category: { title: string; slug: string } | null = null;
  if (r.category && typeof r.category === "object") {
    const cat = r.category as Record<string, unknown>;
    const catSlug = cat.slug;
    category = {
      title: String(cat.title || "General"),
      slug: typeof catSlug === "string"
        ? catSlug
        : (typeof catSlug === "object" && catSlug !== null && "current" in catSlug
            ? String((catSlug as { current: unknown }).current)
            : "general"),
    };
  }

  const rawSlug = r.slug;
  const slugStr = typeof rawSlug === "string"
    ? rawSlug
    : (typeof rawSlug === "object" && rawSlug !== null && "current" in rawSlug
        ? String((rawSlug as { current: unknown }).current)
        : "");

  return {
    _id: String(r._id || ""),
    sqlId: typeof r.sqlId === "number" && !isNaN(r.sqlId) ? r.sqlId : null,
    name: String(r.name || r.title || "Untitled Product"),
    slug: slugStr,
    price: typeof r.price === "number" ? r.price : Number(r.price) || 0,
    compareAtPrice: r.compareAtPrice ? Number(r.compareAtPrice) || null : null,
    images,
    category,
    description: typeof r.description === "string" ? r.description : "",
    sizes,
    colors,
    stock: typeof r.stock === "number" ? r.stock : Number(r.stock) || 0,
    featured: Boolean(r.featured),
    bestSeller: Boolean(r.bestSeller || r.bestseller),
  };
}

/**
 * Normalizes raw category response
 */
export function normalizeCategory(raw: unknown): Category {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const rawImage = r.image;
  let resolvedImage: string | undefined = undefined;
  if (rawImage && typeof rawImage === "string" && rawImage.trim() && rawImage !== DEFAULT_PLACEHOLDER_IMAGE) {
    resolvedImage = rawImage.trim();
  } else if (rawImage && typeof rawImage === "object") {
    const resolved = resolveImageUrl(rawImage, "");
    if (resolved && resolved !== DEFAULT_PLACEHOLDER_IMAGE) {
      resolvedImage = resolved;
    }
  }

  const rawSlug = r.slug;
  const slugStr = typeof rawSlug === "string"
    ? rawSlug
    : (typeof rawSlug === "object" && rawSlug !== null && "current" in rawSlug
        ? String((rawSlug as { current: unknown }).current)
        : "");

  return {
    _id: String(r._id || ""),
    title: String(r.title || "Untitled Category").trim(),
    slug: slugStr,
    image: resolvedImage,
    lqip: typeof r.lqip === "string" ? r.lqip : undefined,
    description: typeof r.description === "string" ? r.description : "",
    productCount: typeof r.productCount === "number" ? r.productCount : 0,
  };
}

export interface GetAllProductsOptions {
  categorySlug?: string;
  sort?: "price-asc" | "price-desc" | "newest";
  limit?: number;
}

export type ProductSort = "newest" | "price-asc" | "price-desc" | "name";

export interface GetProductsFilterOptions {
  categorySlug?: string;
  sort?: ProductSort;
  inStockOnly?: boolean;
  offset?: number;
  limit?: number;
}

export interface ProductsWithCountResult {
  products: Product[];
  total: number;
}

/**
 * Fetch products with filtering (category, in-stock), sorting, and pagination (offset + limit),
 * plus the total count of matching products for catalog count & load more functionality.
 * Uses 60 seconds Next.js revalidation with tags.
 */
export async function getProductsWithCount(
  options: GetProductsFilterOptions = {}
): Promise<ProductsWithCountResult> {
  try {
    const {
      categorySlug,
      sort = "newest",
      inStockOnly = false,
      offset = 0,
      limit = 12,
    } = options;

    const conditions: string[] = ['_type == "product"'];

    if (categorySlug && categorySlug.trim()) {
      conditions.push("category->slug.current == $categorySlug");
    }

    if (inStockOnly) {
      conditions.push("stock > 0");
    }

    const filterClause = conditions.join(" && ");

    let orderClause = "| order(_createdAt desc)";
    if (sort === "price-asc") {
      orderClause = "| order(price asc)";
    } else if (sort === "price-desc") {
      orderClause = "| order(price desc)";
    } else if (sort === "name") {
      orderClause = "| order(name asc)";
    }

    const end = offset + limit;

    const query = groq`
      {
        "items": *[${filterClause}] ${orderClause} [$offset...$end] {
          ${PRODUCT_PROJECTION}
        },
        "total": count(*[${filterClause}])
      }
    `;

    const raw = await sanityFetch<{
      items?: Record<string, unknown>[];
      total?: number;
    }>({
      query,
      params: {
        categorySlug: categorySlug ? categorySlug.trim() : null,
        offset,
        end,
      },
      revalidate: 60,
      tags: [
        "products",
        ...(categorySlug ? [`category:${categorySlug.trim()}`] : []),
      ],
    });

    const rawItems = Array.isArray(raw?.items) ? raw.items : [];
    const products = rawItems.map(normalizeProduct);
    const total = typeof raw?.total === "number" ? raw.total : products.length;

    return { products, total };
  } catch (error) {
    console.error("Error fetching products with count from Sanity:", error);
    return { products: [], total: 0 };
  }
}

/**
 * Fetch related products from the same category, falling back to best sellers/recent products
 * if there are fewer than the requested limit.
 * Uses 60 seconds Next.js revalidation with tags.
 */
export async function getRelatedProducts(
  categorySlug?: string | null,
  currentProductId?: string,
  limit = 4
): Promise<Product[]> {
  try {
    const safeProductId = currentProductId || "";
    let related: Product[] = [];

    if (categorySlug && categorySlug.trim()) {
      const query = groq`
        *[_type == "product" && category->slug.current == $categorySlug && _id != $safeProductId]
        | order(_createdAt desc)[0...$limit] {
          ${PRODUCT_PROJECTION}
        }
      `;

      const raw = await sanityFetch<Record<string, unknown>[]>({
        query,
        params: {
          categorySlug: categorySlug.trim(),
          safeProductId,
          limit,
        },
        revalidate: 60,
        tags: ["products", `category:${categorySlug.trim()}`],
      });

      if (Array.isArray(raw)) {
        related = raw.map(normalizeProduct);
      }
    }

    // If we have enough related products, return them
    if (related.length >= limit) {
      return related.slice(0, limit);
    }

    // Otherwise, fill the remainder with best sellers / featured products
    const needed = limit - related.length;
    const excludeIds = [safeProductId, ...related.map((p) => p._id)].filter(Boolean);

    const fallbackQuery = groq`
      *[_type == "product" && !(_id in $excludeIds)]
      | order(bestSeller desc, featured desc, _createdAt desc)[0...$needed] {
        ${PRODUCT_PROJECTION}
      }
    `;

    const rawFallback = await sanityFetch<Record<string, unknown>[]>({
      query: fallbackQuery,
      params: {
        excludeIds,
        needed,
      },
      revalidate: 60,
      tags: ["products", "best-sellers"],
    });

    if (Array.isArray(rawFallback)) {
      const fallbackProducts = rawFallback.map(normalizeProduct);
      related = [...related, ...fallbackProducts];
    }

    return related.slice(0, limit);
  } catch (error) {
    console.error("Error fetching related products from Sanity:", error);
    return [];
  }
}

/**
 * Fetch all product slugs for generateStaticParams.
 * Uses 60 seconds Next.js revalidation with tags.
 */
export async function getAllProductSlugs(): Promise<string[]> {
  try {
    const query = groq`
      *[_type == "product" && defined(slug.current)].slug.current
    `;

    const raw = await sanityFetch<string[]>({
      query,
      params: {},
      revalidate: 60,
      tags: ["products"],
    });

    if (!Array.isArray(raw)) return [];
    return raw.filter((slug): slug is string => typeof slug === "string" && Boolean(slug.trim()));
  } catch (error) {
    console.error("Error fetching all product slugs from Sanity:", error);
    return [];
  }
}

/**
 * Fetch all products with optional category filter, sorting, and limit.
 * Uses 60 seconds Next.js revalidation with tags.
 */
export async function getAllProducts(options: GetAllProductsOptions = {}): Promise<Product[]> {
  try {
    const { categorySlug, sort = "newest", limit = 100 } = options;

    let orderClause = "| order(_createdAt desc)";
    if (sort === "price-asc") {
      orderClause = "| order(price asc)";
    } else if (sort === "price-desc") {
      orderClause = "| order(price desc)";
    }

    const query = groq`
      *[_type == "product" && (!defined($categorySlug) || category->slug.current == $categorySlug)]
      ${orderClause}
      [0...$limit] {
        ${PRODUCT_PROJECTION}
      }
    `;

    const raw = await sanityFetch<Record<string, unknown>[]>({
      query,
      params: {
        categorySlug: categorySlug || null,
        limit,
      },
      revalidate: 60,
      tags: ["products", ...(categorySlug ? [`category:${categorySlug}`] : [])],
    });

    if (!Array.isArray(raw)) return [];
    return raw.map(normalizeProduct);
  } catch (error) {
    console.error("Error fetching all products from Sanity:", error);
    return [];
  }
}

/**
 * Fetch a single product by its slug.
 * Uses 60 seconds Next.js revalidation with tags.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!slug) return null;
  try {
    const raw = await sanityFetch<Record<string, unknown> | null>({
      query: PRODUCT_BY_SLUG_QUERY,
      params: { slug },
      revalidate: 60,
      tags: ["products", `product:${slug}`],
    });

    if (!raw) return null;
    return normalizeProduct(raw);
  } catch (error) {
    console.error(`Error fetching product by slug "${slug}" from Sanity:`, error);
    return null;
  }
}

/**
 * Fetch featured products.
 * Uses 60 seconds Next.js revalidation with tags.
 */
export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  try {
    const raw = await sanityFetch<Record<string, unknown>[]>({
      query: FEATURED_PRODUCTS_QUERY,
      params: { limit },
      revalidate: 60,
      tags: ["products", "featured"],
    });

    if (!Array.isArray(raw)) return [];
    return raw.map(normalizeProduct);
  } catch (error) {
    console.error("Error fetching featured products from Sanity:", error);
    return [];
  }
}

/**
 * Fetch best seller products.
 * Uses 60 seconds Next.js revalidation with tags.
 */
export async function getBestSellerProducts(limit = 8): Promise<Product[]> {
  try {
    const raw = await sanityFetch<Record<string, unknown>[]>({
      query: BEST_SELLER_PRODUCTS_QUERY,
      params: { limit },
      revalidate: 60,
      tags: ["products", "best-sellers"],
    });

    if (!Array.isArray(raw)) return [];
    return raw.map(normalizeProduct);
  } catch (error) {
    console.error("Error fetching best sellers from Sanity:", error);
    return [];
  }
}

/**
 * Fetch all categories.
 * Uses 60 seconds Next.js revalidation with tags.
 */
export async function getAllCategories(): Promise<Category[]> {
  try {
    const raw = await sanityFetch<Record<string, unknown>[]>({
      query: ALL_CATEGORIES_QUERY,
      params: {},
      revalidate: 60,
      tags: ["categories"],
    });

    if (!Array.isArray(raw)) return [];
    return raw.map(normalizeCategory);
  } catch (error) {
    console.error("Error fetching categories from Sanity:", error);
    return [];
  }
}
