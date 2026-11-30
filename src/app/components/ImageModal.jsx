"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useDispatch, useSelector } from "react-redux";
import { setActiveImg } from "../redux/features/ProductDetailSlice";
import { setActiveCollectionImg } from "../redux/features/CollectionDetailSlice";

export default function ImageModal({ isTrue = false }) {
  const modalRef = useRef(null);
  const imageRef = useRef(null);

  const dispatch = useDispatch();

  useEffect(() => {
    // Animate overlay
    const modal = modalRef.current;
    const image = imageRef.current;
    gsap.fromTo(
      modal,
      { opacity: 0 },
      { opacity: 1, pointerEvents: "auto", duration: 0.3, ease: "power2.out" },
    );

    // Animate image zoom
    gsap.fromTo(
      image,
      { scale: 0.8, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.4, ease: "power3.out" },
    );

    return () => {
      // kill all tweens
      gsap.killTweensOf(modal);
      gsap.killTweensOf(image);
    };
  }, []);

  const handleClose = () => {
    if (!modalRef.current || !imageRef.current) return;
    // Reverse animation
    gsap.to(imageRef.current, {
      scale: 0.8,
      opacity: 0,
      duration: 0.3,
      ease: "power3.in",
    });

    gsap.to(modalRef.current, {
      pointerEvents: "none",
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
      onComplete: () => {
        if (isTrue) {
          dispatch(setActiveCollectionImg(null));
        } else {
          dispatch(setActiveImg(null));
        }
      },
    });
  };

  const productState = useSelector((state) => state.productsDetail);
  const collectionState = useSelector((state) => state.collectionDetail);

  const { activeImages, activeIndex } = isTrue ? collectionState : productState;

  const images = activeImages?.images ?? [];
  const initialSlide = activeImages?.index ?? activeIndex ?? 0;

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label="Image preview modal"
      className="fixed inset-0 px-2.5 md:px-4 lg:px-5 bg-black/80 z-50 flex items-center justify-center"
      onClick={handleClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") handleClose();
      }}
      tabIndex={-1}
    >
      <div
        ref={imageRef}
        className="relative w-full h-[90%] "
        onClick={(e) => e.stopPropagation()}
      >
        {/* <Image src={img} alt="Expanded Image" fill className="object-contain" /> */}
        <Swiper
          initialSlide={initialSlide}
          modules={[Autoplay]}
          autoplay={{ delay: 4000, disableOnInteraction: false }}
          loop={true}
          className="w-full h-full !z-0"
        >
          {images.map((image) => (
            <SwiperSlide key={image} className="relative w-full h-full">
              <Image src={image} alt="" fill className="object-contain" />
            </SwiperSlide>
          ))}
        </Swiper>
        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close image preview"
          className="absolute top-0 right-[0.4rem] text-white  hover:text-[#DD8560]  transition-colors duration-100 ease-in text-3xl lg:text-4xl xl:text-5xl 2xl:text-6xl 3xl:text-7xl cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
