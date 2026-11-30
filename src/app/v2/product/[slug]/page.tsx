import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getRelatedProducts,
  getAllProductSlugs,
} from "@/sanity/lib/queries";
import { ProductGallery } from "@/components/v2/product/ProductGallery";
import { ProductDetails } from "@/components/v2/product/ProductDetails";
import { ProductRelated } from "@/components/v2/product/ProductRelated";

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found | VELVRA",
      description: "The requested creation could not be found.",
    };
  }

  const primaryImage = product.images?.[0]?.url;

  return {
    title: `${product.name} | VELVRA Luxury Minimal`,
    description:
      product.description ||
      `Discover ${product.name} by VELVRA. Refined architectural lines, timeless tailoring, and artisanal luxury.`,
    openGraph: {
      title: `${product.name} | VELVRA`,
      description:
        product.description ||
        `Discover ${product.name} crafted with timeless design.`,
      images: primaryImage ? [{ url: primaryImage }] : [],
    },
  };
}

export default async function V2ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Fetch up to 4 related products from the same category or best sellers
  const relatedProducts = await getRelatedProducts(
    product.category?.slug,
    product._id,
    4
  );

  // Structured Data (JSON-LD) for SEO
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images?.map((img) => img.url) || [],
    description: product.description || `Luxury ${product.name} from VELVRA`,
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      {/* Product JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <div className="flex-1 v2-container v2-page-top">
        {/* Two-column layout: Gallery left (~58%), Details right (sticky below header) */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-16 items-start">
          {/* Gallery Column */}
          <div className="w-full lg:w-[58%] shrink-0">
            <ProductGallery
              images={product.images}
              productName={product.name}
            />
          </div>

          {/* Details Column: sticky below header */}
          <div className="w-full lg:flex-1 lg:sticky lg:top-28 lg:self-start">
            <ProductDetails product={product} />
          </div>
        </div>

        {/* You May Also Like Section */}
        <ProductRelated products={relatedProducts} />
      </div>
    </>
  );
}
