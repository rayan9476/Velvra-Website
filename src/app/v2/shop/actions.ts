"use server";

import { getProductsWithCount, type ProductSort } from "@/sanity/lib/queries";
import type { Product } from "@/types/v2";

export interface LoadMoreParams {
  categorySlug?: string;
  sort?: ProductSort;
  inStockOnly?: boolean;
  offset: number;
  limit?: number;
}

export interface LoadMoreResult {
  products: Product[];
  total: number;
}

export async function loadMoreProducts(params: LoadMoreParams): Promise<LoadMoreResult> {
  return await getProductsWithCount(params);
}
