import { useEffect, useRef } from "react";

export default function useSwiperAutoplay(activeImg) {
  const swiperRef = useRef(null);

  useEffect(() => {
    if (!swiperRef.current) return;

    if (activeImg) {
      swiperRef.current.autoplay.stop();
    } else {
      swiperRef.current.autoplay.start();
    }
  }, [activeImg]);

  return swiperRef;
}
