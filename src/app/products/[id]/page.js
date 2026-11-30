"use client";
import { useEffect } from "react";
import ImageModal from "@/app/components/ImageModal";
import ProductDetailSwiper from "@/app/components/ProductDetailSwiper";
import YouMayAlsoLike from "@/app/components/YouMayAlsoLike";
import ProductDetailSection from "@/app/components/ProductDetailSection";
import { useParams } from "next/navigation";
import { fetchProduct, fetchProducts } from "@/app/lib/services";
import { Skeleton } from "boneyard-js/react";
import { useDispatch, useSelector } from "react-redux";
import {
  setProducts,
  setRelated,
  setLoading,
  setError,
} from "../../redux/features/ProductDetailSlice";
import RevealUp from "@/app/components/RevealUp";
import useSwiperAutoplay from "@/app/hooks/useSwiperAutoplay";
import { store } from "@/app/redux/store";

export default function ProductDetail() {
  const dispatch = useDispatch();

  const { activeImages, product, related, isLoading, error } = useSelector(
    (state) => state.productsDetail,
  );

  const swiperRef = useSwiperAutoplay(activeImages);

  const { id } = useParams();

  useEffect(() => {
    const load = async () => {
      try {
        dispatch(setLoading());
        let data = null;
        try {
          data = await fetchProduct(id);
        } catch (apiErr) {
          const stateProducts = store.getState().products?.products || [];
          data = stateProducts.find((p) => String(p.id) === String(id));
          if (!data) throw apiErr;
        }

        if (!data) throw new Error("Product not found");

        const parsed = {
          ...data,
          id: data.id || id,
          brand: data.brand || "VELVRA",
          name: data.name,
          price: Number(data.price),
          image: data.image || "",
          colors:
            typeof data.colors === "string"
              ? JSON.parse(data.colors)
              : data.colors || ["#111111"],
          sizes:
            typeof data.sizes === "string"
              ? JSON.parse(data.sizes)
              : data.sizes || ["S", "M", "L", "XL"],
          images:
            typeof data.images === "string"
              ? JSON.parse(data.images)
              : data.images || [data.image].filter(Boolean),
        };

        dispatch(setProducts(parsed));

        try {
          const all = await fetchProducts();
          const relatedProducts = all.filter((p) => String(p.id) !== String(id)).slice(0, 4);
          dispatch(setRelated(relatedProducts));
        } catch {
          const stateProducts = store.getState().products?.products || [];
          const relatedProducts = stateProducts.filter((p) => String(p.id) !== String(id)).slice(0, 4);
          dispatch(setRelated(relatedProducts));
        }
      } catch (err) {
        dispatch(
          setError(
            err.response?.data?.message || err.message || "Something went wrong",
          ),
        );
      }
    };

    if (id) {
      load();
    }
  }, [id, dispatch]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="font-[Tenor_Sans] text-gray-500 tracking-wider">Loading product...</p>
      </div>
    );
  }

  if (error && (!product || !product.name)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <p className="font-[Tenor_Sans] text-gray-500 tracking-wider">{error}</p>
      </div>
    );
  }

  return (
    <>
      <Skeleton name="product-details" loading={isLoading} error={error}>
        <div className=" px-2.5 md:px-4 lg:px-5  pt-4 md:pt-5 lg:pt-6 xl:pt-7 2xl:pt-8 3xl:pt-10  ">
          <div className="flex flex-col lg:flex-row lg:gap-8 ">
            <div className="just-for-you  w-full lg:w-[55%] xl:w-[50%]">
              <ProductDetailSwiper
                product={product}
                swiperRef={swiperRef}
                isTrue={false}
              />
            </div>

            <ProductDetailSection product={product} />
          </div>

          {related && related.length > 0 && (
            <RevealUp>
              <YouMayAlsoLike product={related} />
            </RevealUp>
          )}
        </div>
      </Skeleton>

      {activeImages?.images?.length > 0 && <ImageModal isTrue={false} />}
    </>
  );
}
