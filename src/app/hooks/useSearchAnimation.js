import { gsap } from "gsap";
import { useRef } from "react";

export default function useSearchAnimation(ref, searchWrapperRef) {
  const getSearchWidth = () => {
    const w = window.innerWidth;
    if (w >= 1920) return "680px"; // 2xl
    if (w >= 1280) return "480px"; // xl
    if (w >= 1024) return "380px"; // lg
    if (w >= 768) return "400px"; // md
    return "100%"; // base
  };
  const tl = useRef(null);
  const openSearch = () => {
    tl.current?.kill();

    tl.current = gsap.timeline();

    tl.current.to(searchWrapperRef.current, {
      width: getSearchWidth(),
      duration: 0.25,
      ease: "power2.out",
    });

    tl.current.fromTo(
      ref.current,
      {
        x: 20,
        scaleX: 0.9,
        opacity: 0,
        pointerEvents: "none",
      },
      {
        x: 0,
        scaleX: 1,
        opacity: 1,
        pointerEvents: "auto",
        duration: 0.2,
        ease: "power2.out",
        onComplete: () => ref.current?.focus(),
      },
      "<0.05",
    );
  };

  const closeSearch = (onDone) => {
    ref.current?.blur();

    tl.current?.kill();

    tl.current = gsap.timeline({
      onComplete: onDone,
    });

    tl.current.to(ref.current, {
      x: 20,
      scaleX: 0.9,
      opacity: 0,
      pointerEvents: "none",
      duration: 0.15,
      ease: "power2.in",
    });

    tl.current.to(
      searchWrapperRef.current,
      {
        width: 0,
        duration: 0.2,
        ease: "power2.inOut",
      },
      "<",
    );
  };
  return { openSearch, closeSearch };
}
