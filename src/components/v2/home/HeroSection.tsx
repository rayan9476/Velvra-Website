// \"use client\";

// import React, { useState, useEffect, useCallback, useRef } from \"react\";
// import Image from \"next/image\";
// import Link from \"next/link\";
// import {
//   LazyMotion,
//   domAnimation,
//   m,
//   useReducedMotion,
//   AnimatePresence,
// } from \"framer-motion\";
// import { ArrowRight, ChevronLeft, ChevronRight } from \"lucide-react\";
// import { Button } from \"@/components/v2/ui/button\";

// interface HeroSlide {
//   id: string;
//   image: string;
//   objectPosition: string;
//   tagline: string;
//   title: string;
//   description: string;
// }

// const HERO_SLIDES: HeroSlide[] = [
//   {
//     id: \"slide-1\",
//     image: \"/v2/hero.jpg\",
//     objectPosition: \"center 30%\",
//     tagline: \"Autumn / Winter Editorial\",
//     title: \"Elegance Redefined\",
//     description:
//       \"A quiet study in architectural silhouettes, bespoke natural textiles, and timeless form.\",
//   },
//   {
//     id: \"slide-2\",
//     image:
//       \"https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=3840&auto=format&fit=crop\",
//     objectPosition: \"center 25%\",
//     tagline: \"Bespoke Tailoring\",
//     title: \"Sculptural Form\",
//     description:
//       \"Impeccable tailoring and enduring materials crafted for distinguished modern wardrobes.\",
//   },
//   {
//     id: \"slide-3\",
//     image:
//       \"https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=3840&auto=format&fit=crop\",
//     objectPosition: \"center 35%\",
//     tagline: \"Atelier Velvra\",
//     title: \"Enduring Presence\",
//     description:
//       \"An intentional dialogue between traditional artisanal craftsmanship and contemporary minimalist design.\",
//   },
// ];

// export function HeroSection() {
//   const [currentSlide, setCurrentSlide] = useState(0);
//   const [isPaused, setIsPaused] = useState(false);
//   const prefersReducedMotion = useReducedMotion();
//   const timerRef = useRef<NodeJS.Timeout | null>(null);

//   const totalSlides = HERO_SLIDES.length;

//   const nextSlide = useCallback(() => {
//     setCurrentSlide((prev) => (prev + 1) % totalSlides);
//   }, [totalSlides]);

//   const prevSlide = useCallback(() => {
//     setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
//   }, [totalSlides]);

//   // Tab visibility change detection: pause autoplay when tab is inactive
//   useEffect(() => {
//     const handleVisibilityChange = () => {
//       setIsPaused(document.visibilityState === \"hidden\");
//     };
//     document.addEventListener(\"visibilitychange\", handleVisibilityChange);
//     return () => {
//       document.removeEventListener(\"visibilitychange\", handleVisibilityChange);
//     };
//   }, []);

//   // Autoplay timer with pause support for reduced-motion and hidden tab
//   useEffect(() => {
//     if (prefersReducedMotion || isPaused) {
//       if (timerRef.current) clearInterval(timerRef.current);
//       return;
//     }

//     timerRef.current = setInterval(nextSlide, 6500);
//     return () => {
//       if (timerRef.current) clearInterval(timerRef.current);
//     };
//   }, [nextSlide, prefersReducedMotion, isPaused]);

//   const activeSlide = HERO_SLIDES[currentSlide] ?? HERO_SLIDES[0]!;

//   return (
//     <LazyMotion features={domAnimation}>
//       <section
//         className=\"relative h-svh sm:min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#0A0A0A]\"
//         onMouseEnter={() => setIsPaused(true)}
//         onMouseLeave={() => setIsPaused(false)}
//         aria-label=\"Hero Carousel\"
//       >
//         {/* Background Slides */}
//         <div className=\"absolute inset-0 z-0 select-none\">
//           {HERO_SLIDES.map((slide, index) => {
//             const isActive = index === currentSlide;
//             const isFirst = index === 0;

//             return (
//               <div
//                 key={slide.id}
//                 style={{
//                   visibility: isActive ? \"visible\" : \"hidden\",
//                   pointerEvents: isActive ? \"auto\" : \"none\",
//                 }}
//                 className={cn(
//                   \"absolute inset-0 transition-opacity duration-1000 ease-in-out\",
//                   isActive ? \"opacity-100 z-10\" : \"opacity-0 z-0\",
//                 )}
//               >
//                 <div
//                   className={cn(
//                     \"relative w-full h-full transition-transform duration-1000 ease-out\",
//                     isActive ? \"scale-100\" : \"scale-105\",
//                   )}
//                 >
//                   <Image
//                     src={slide.image}
//                     alt={slide.title}
//                     fill
//                     priority={isFirst}
//                     quality={75}
//                     sizes=\"100vw\"
//                     style={{ objectPosition: slide.objectPosition }}
//                     className=\"object-cover\"
//                   />
//                 </div>
//               </div>
//             );
//           })}

//           {/* Top scrim: keeps navbar links readable over bright hero images */}
//           <div className=\"v2-hero-top-scrim\" />
//           {/* Bottom scrim: headline readability */}
//           <div className=\"absolute inset-0 bg-gradient-to-t from-black/55 via-black/25 to-transparent z-10\" />
//         </div>

//         {/* Hero Content Container */}
//         <div className=\"relative z-20 v2-container py-36 sm:py-40 text-center text-[#F5F0E8] flex flex-col items-center\">
//           <AnimatePresence mode=\"wait\">
//             <m.div
//               key={activeSlide.id}
//               initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
//               transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
//               className=\"max-w-4xl space-y-5 sm:space-y-6\"
//             >
//               <span className=\"v2-label inline-block uppercase text-[#C9A84C] font-semibold\">
//                 {activeSlide.tagline}
//               </span>

//               <h1 className=\"v2-hero-title font-heading uppercase font-bold text-[#F5F0E8] max-w-3xl mx-auto\">
//                 {activeSlide.title}
//               </h1>

//               <p className=\"v2-body text-[#E6E0D5] max-w-xl mx-auto font-light tracking-wide pt-1\">
//                 {activeSlide.description}
//               </p>

//               <div className=\"pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-center gap-4\">
//                 <Link href=\"/v2/shop\">
//                   <Button
//                     variant=\"gold\"
//                     size=\"lg\"
//                     className=\"min-w-[13.75rem] text-[0.75rem] tracking-[0.15625rem] uppercase font-semibold hover:brightness-105\"
//                   >
//                     <span>Explore Collection</span>
//                     <ArrowRight className=\"w-4 h-4 ml-1.5\" />
//                   </Button>
//                 </Link>
//               </div>
//             </m.div>
//           </AnimatePresence>
//         </div>

//         {/* Carousel Navigation Buttons (Desktop) */}
//         <div className=\"hidden sm:flex absolute inset-x-6 2xl:inset-x-12 top-1/2 -translate-y-1/2 z-20 justify-between pointer-events-none\">
//           <button
//             type=\"button\"
//             onClick={prevSlide}
//             aria-label=\"Previous slide\"
//             className=\"pointer-events-auto p-2.5 rounded-full bg-black/25 hover:bg-black/55 text-[#F5F0E8] hover:text-[#C9A84C] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A84C]\"
//           >
//             <ChevronLeft className=\"w-5 h-5 2xl:w-6 2xl:h-6\" />
//           </button>
//           <button
//             type=\"button\"
//             onClick={nextSlide}
//             aria-label=\"Next slide\"
//             className=\"pointer-events-auto p-2.5 rounded-full bg-black/25 hover:bg-black/55 text-[#F5F0E8] hover:text-[#C9A84C] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A84C]\"
//           >
//             <ChevronRight className=\"w-5 h-5 2xl:w-6 2xl:h-6\" />
//           </button>
//         </div>

//         {/* Slide Indicators */}
//         <div className=\"absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5\">
//           {HERO_SLIDES.map((slide, idx) => (
//             <button
//               key={slide.id}
//               type=\"button\"
//               onClick={() => setCurrentSlide(idx)}
//               aria-label={`Go to slide ${idx + 1}`}
//               className={cn(
//                 \"h-1 rounded-full transition-all duration-500\",
//                 idx === currentSlide
//                   ? \"w-8 bg-[#C9A84C]\"
//                   : \"w-2 bg-white/40 hover:bg-white/70\",
//               )}
//             />
//           ))}
//         </div>
//       </section>
//     </LazyMotion>
//   );
// }

// function cn(...classes: (string | undefined | null | false)[]) {
//   return classes.filter(Boolean).join(\" \");
// }

// "use client";

// import React, { useState, useEffect, useCallback, useRef, memo } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { Instrument_Serif } from "next/font/google";
// import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
// import type { Variants } from "framer-motion";
// import { ArrowRight } from "lucide-react";
// import { Swiper, SwiperSlide } from "swiper/react";
// import { Autoplay, EffectFade, Keyboard } from "swiper/modules";
// import type { Swiper as SwiperType } from "swiper";
// import "swiper/css";
// import "swiper/css/effect-fade";

// // ── Instrument Serif — loaded only for the hero headline ─────────────────────
// // 300 (Light) is requested; 400 is included as a fallback since the font only
// // ships regular and italic. We rely on font-weight: 300 CSS which the browser
// // will render at 400 weight (the lightest available), giving the elegant look.
// const instrumentSerif = Instrument_Serif({
//   subsets: ["latin"],
//   weight: ["400"],
//   style: ["normal", "italic"],
//   variable: "--font-instrument-serif",
//   display: "swap",
//   preload: true,
// });

// // ── Slide data ────────────────────────────────────────────────────────────────
// interface HeroSlide {
//   id: string;
//   image: string;
//   objectPosition: string;
//   label: string;
//   title: string;
//   description: string;
// }

// /** Keep URLs as-is; only texts have been updated per spec. */
// const HERO_SLIDES: HeroSlide[] = [
//   {
//     id: "slide-1",
//     image: "/v2/public/hero-1.jpg",
//     objectPosition: "center 30%",
//     label: "New season",
//     title: "Quiet luxury, redefined",
//     description:
//       "Architectural silhouettes in natural textiles, built to last.",
//   },
//   {
//     id: "slide-2",
//     image: "/v2/public/hero-2.jpg",
//     objectPosition: "center 25%",
//     label: "Tailoring",
//     title: "Cut with intention",
//     description: "Impeccable construction for the modern, discerning wardrobe.",
//   },
//   {
//     id: "slide-3",
//     image: "/v2/public/hero-3.jpg",
//     objectPosition: "center 35%",
//     label: "Atelier Velvra",
//     title: "Made to be worn for years",
//     description:
//       "Craft that endures — tradition expressed in contemporary form.",
//   },
// ];

// const SLIDE_DELAY_MS = 6500;
// const TOTAL = HERO_SLIDES.length;

// // ── Slide counter with progress bar ──────────────────────────────────────────
// interface SlideCounterProps {
//   current: number;
//   total: number;
//   /** ms remaining in the current slide's autoplay delay */
//   delayMs: number;
//   paused: boolean;
//   reducedMotion: boolean;
//   progressKey: number;
// }

// const SlideCounter = memo(function SlideCounter({
//   current,
//   total,
//   delayMs,
//   paused,
//   reducedMotion,
//   progressKey,
// }: SlideCounterProps) {
//   const pad = (n: number) => String(n + 1).padStart(2, "0");

//   return (
//     <div
//       className="hero-counter"
//       aria-live="polite"
//       aria-label={`Slide ${current + 1} of ${total}`}
//     >
//       {/* Tabular numeric counter */}
//       <span className="hero-counter__label">
//         {pad(current)}&thinsp;/&thinsp;{pad(total - 1)}
//       </span>

//       {/* Progress line */}
//       <div className="hero-counter__track" aria-hidden="true">
//         <div
//           key={progressKey}
//           className="hero-counter__fill"
//           style={
//             reducedMotion
//               ? { transform: "scaleX(0)", animation: "none" }
//               : {
//                   animation: `hero-progress ${delayMs}ms linear forwards`,
//                   animationPlayState: paused ? "paused" : "running",
//                 }
//           }
//         />
//       </div>
//     </div>
//   );
// });

// // ── Hero link with animated underline ────────────────────────────────────────
// interface HeroLinkProps {
//   href: string;
//   label: string;
//   /** Show underline at low opacity by default (primary CTA) */
//   underlineDefault?: boolean;
// }

// const HeroLink = memo(function HeroLink({
//   href,
//   label,
//   underlineDefault = false,
// }: HeroLinkProps) {
//   return (
//     <Link href={href} className="hero-link" data-primary={underlineDefault}>
//       <span className="hero-link__text">{label}</span>
//       <ArrowRight className="hero-link__icon" aria-hidden="true" />
//     </Link>
//   );
// });

// // ── HeroSection ───────────────────────────────────────────────────────────────
// export function HeroSection() {
//   const [currentSlide, setCurrentSlide] = useState(0);
//   const [progressKey, setProgressKey] = useState(0);
//   const [isPaused, setIsPaused] = useState(false);
//   const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
//   const [swiper, setSwiper] = useState<SwiperType | null>(null);
//   const prefersReducedMotion = useReducedMotion();
//   const sectionRef = useRef<HTMLElement>(null);

//   // ── Tab visibility ──────────────────────────────────────────────────────
//   useEffect(() => {
//     const onVisibility = () =>
//       setIsPaused(document.visibilityState === "hidden");
//     document.addEventListener("visibilitychange", onVisibility);
//     return () => document.removeEventListener("visibilitychange", onVisibility);
//   }, []);

//   // ── Autoplay control (hover / reduced-motion / tab-hidden) ──────────────
//   useEffect(() => {
//     if (!swiper?.autoplay) return;
//     if (prefersReducedMotion || isPaused) {
//       swiper.autoplay.stop();
//     } else {
//       if (!swiper.autoplay.running) {
//         swiper.autoplay.start();
//       } else if (swiper.autoplay.paused) {
//         swiper.autoplay.resume();
//       }
//     }
//   }, [swiper, prefersReducedMotion, isPaused]);

//   const handleMouseEnter = useCallback(() => setIsPaused(true), []);
//   const handleMouseLeave = useCallback(() => setIsPaused(false), []);

//   const resumeAutoplayIfActive = useCallback(
//     (s: SwiperType) => {
//       if (!prefersReducedMotion && !isPaused && s.autoplay) {
//         if (!s.autoplay.running) {
//           s.autoplay.start();
//         } else if (s.autoplay.paused) {
//           s.autoplay.resume();
//         }
//       }
//     },
//     [prefersReducedMotion, isPaused],
//   );

//   const handleSlideChange = useCallback(
//     (s: SwiperType) => {
//       const idx = s.realIndex ?? s.activeIndex;
//       setCurrentSlide(idx);
//       setProgressKey((prev) => prev + 1);
//       resumeAutoplayIfActive(s);
//     },
//     [resumeAutoplayIfActive],
//   );

//   const handleTouchEnd = useCallback(
//     (s: SwiperType) => {
//       resumeAutoplayIfActive(s);
//     },
//     [resumeAutoplayIfActive],
//   );

//   const activeSlide = HERO_SLIDES[currentSlide] ?? HERO_SLIDES[0]!;

//   // Per-child animation variants (staggered fade-up)
//   const containerVariants: Variants = {
//     hidden: {},
//     show: {
//       transition: { staggerChildren: 0.06 },
//     },
//     exit: {},
//   };

//   // When reduced motion is preferred, all variants resolve to no-op visible state
//   const itemVariants: Variants = prefersReducedMotion
//     ? {
//         hidden: { opacity: 1, y: 0 },
//         show: { opacity: 1, y: 0 },
//         exit: { opacity: 1, y: 0 },
//       }
//     : {
//         hidden: { opacity: 0, y: 12 },
//         show: {
//           opacity: 1,
//           y: 0,
//           transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
//         },
//         exit: {
//           opacity: 0,
//           y: -8,
//           transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
//         },
//       };

//   return (
//     <>
//       <LazyMotion features={domAnimation}>
//         <section
//           ref={sectionRef}
//           className={`hero-section ${instrumentSerif.variable}`}
//           onMouseEnter={handleMouseEnter}
//           onMouseLeave={handleMouseLeave}
//           aria-label="Hero Carousel"
//           aria-roledescription="carousel"
//         >
//           {/* ── Background images (Swiper fade) ──────────────────────────── */}
//           <div className="hero-slides" aria-hidden="true">
//             <Swiper
//               modules={[Autoplay, EffectFade, Keyboard]}
//               effect="fade"
//               fadeEffect={{ crossFade: true }}
//               speed={1000}
//               rewind={true}
//               allowTouchMove
//               grabCursor
//               keyboard={{ enabled: true }}
//               autoplay={{
//                 delay: SLIDE_DELAY_MS,
//                 disableOnInteraction: false,
//                 pauseOnMouseEnter: false,
//                 stopOnLastSlide: false,
//               }}
//               onSwiper={setSwiper}
//               onSlideChange={handleSlideChange}
//               onTouchEnd={handleTouchEnd}
//               className="hero-swiper"
//             >
//               {HERO_SLIDES.map((slide, index) => {
//                 const isFirst = index === 0;
//                 return (
//                   <SwiperSlide key={slide.id} className="hero-slide-item">
//                     {/* Ken Burns: scale 1.06 → 1 on active slide */}
//                     <div
//                       className={
//                         index === currentSlide
//                           ? "hero-slide-inner hero-slide-inner--active"
//                           : "hero-slide-inner"
//                       }
//                     >
//                       {!failedImages[slide.id] && (
//                         <Image
//                           src={slide.image}
//                           alt={slide.title}
//                           fill
//                           priority={isFirst}
//                           quality={75}
//                           sizes="100vw"
//                           style={{ objectPosition: slide.objectPosition }}
//                           className="object-cover"
//                           onError={(e) => {
//                             e.currentTarget.style.display = "none";
//                             setFailedImages((prev) => ({
//                               ...prev,
//                               [slide.id]: true,
//                             }));
//                           }}
//                         />
//                       )}
//                     </div>
//                   </SwiperSlide>
//                 );
//               })}
//             </Swiper>

//             {/* Uniform base tint (all slides) */}
//             <div className="hero-tint" />
//             {/* Top scrim — navbar readability */}
//             <div className="hero-top-scrim" />
//             {/* Left-to-right gradient — text readability */}
//             <div className="hero-left-scrim" />
//             {/* Bottom gradient — counter readability */}
//             <div className="hero-bottom-scrim" />
//           </div>

//           {/* ── Text block: left-aligned, vertically centered ────────────── */}
//           <div className="hero-content-wrap">
//             <div className="v2-container hero-content-container">
//               <m.div
//                 key={activeSlide.id}
//                 variants={containerVariants}
//                 initial="hidden"
//                 animate="show"
//                 exit="exit"
//                 className="hero-text-block"
//               >
//                 {/* Label with leading rule */}
//                 <m.div variants={itemVariants} className="hero-label-row">
//                   <span className="hero-label-rule" aria-hidden="true" />
//                   <span className="hero-label">{activeSlide.label}</span>
//                 </m.div>

//                 {/* Headline */}
//                 <m.h1 variants={itemVariants} className="hero-headline">
//                   {activeSlide.title}
//                 </m.h1>

//                 {/* Description */}
//                 <m.p variants={itemVariants} className="hero-description">
//                   {activeSlide.description}
//                 </m.p>

//                 {/* Links */}
//                 <m.div variants={itemVariants} className="hero-links">
//                   <HeroLink
//                     href="/v2/shop"
//                     label="Shop new arrivals"
//                     underlineDefault
//                   />
//                   <HeroLink href="/v2/shop" label="Explore collection" />
//                 </m.div>
//               </m.div>
//             </div>
//           </div>

//           {/* ── Slide counter — bottom-right ──────────────────────────────── */}
//           <div className="hero-counter-wrap" aria-hidden="true">
//             <SlideCounter
//               current={currentSlide}
//               total={TOTAL}
//               delayMs={SLIDE_DELAY_MS}
//               paused={isPaused || (prefersReducedMotion ?? false)}
//               reducedMotion={prefersReducedMotion ?? false}
//               progressKey={progressKey}
//             />
//           </div>
//         </section>
//       </LazyMotion>

//       {/* ── Component-scoped styles ──────────────────────────────────────── */}
//       <style>{`
//         /* ── Section shell ───────────────────────────────────────────────── */
//         .hero-section {
//           position: relative;
//           width: 100%;
//           min-height: 40rem;
//           height: 100svh;
//           overflow: hidden;
//           background: #0a0a0a;
//           display: flex;
//           flex-direction: column;
//         }

//         /* ── Swiper / image layer ─────────────────────────────────────────── */
//         .hero-slides {
//           position: absolute;
//           inset: 0;
//           z-index: 0;
//           user-select: none;
//         }
//         .hero-swiper {
//           position: absolute;
//           inset: 0;
//           width: 100%;
//           height: 100%;
//         }
//         .hero-swiper .swiper-slide {
//           height: 100%;
//         }

//         /* Ken Burns: inactive = scale(1.06), active = scale(1) */
//         .hero-slide-inner {
//           position: relative;
//           width: 100%;
//           height: 100%;
//           background-color: #0a0a0a;
//           transform: scale(1.06);
//           transition: transform 6500ms ease-out;
//         }
//         .hero-slide-inner--active {
//           transform: scale(1);
//           will-change: transform;
//         }

//         /* ── Overlays ─────────────────────────────────────────────────────── */
//         /* Uniform base tint across all slides */
//         .hero-tint {
//           position: absolute;
//           inset: 0;
//           background: rgba(0, 0, 0, 0.12);
//           pointer-events: none;
//           z-index: 1;
//         }
//         /* Top gradient: 10rem, rgba(0,0,0,0.4) → transparent */
//         .hero-top-scrim {
//           position: absolute;
//           inset: 0;
//           background: linear-gradient(
//             to bottom,
//             rgba(0, 0, 0, 0.40) 0,
//             transparent 10rem
//           );
//           pointer-events: none;
//           z-index: 2;
//         }
//         /* Left-to-right gradient for text readability */
//         .hero-left-scrim {
//           position: absolute;
//           inset: 0;
//           background: linear-gradient(
//             to right,
//             rgba(0, 0, 0, 0.55) 0%,
//             rgba(0, 0, 0, 0.2) 55%,
//             transparent 100%
//           );
//           pointer-events: none;
//           z-index: 3;
//         }
//         /* Light bottom gradient: counter readability */
//         .hero-bottom-scrim {
//           position: absolute;
//           inset: 0;
//           background: linear-gradient(
//             to top,
//             rgba(0, 0, 0, 0.35) 0%,
//             transparent 35%
//           );
//           pointer-events: none;
//           z-index: 4;
//         }
//         @media (max-width: 40rem) {
//           .hero-bottom-scrim {
//             background: linear-gradient(
//               to top,
//               rgba(0, 0, 0, 0.6) 0%,
//               transparent 70%
//             );
//           }
//         }

//         /* ── Content positioning ─────────────────────────────────────────── */
//         .hero-content-wrap {
//           position: absolute;
//           inset: 0;
//           z-index: 20;
//           display: flex;
//           align-items: center;
//           padding-top: 7rem;
//           padding-bottom: 4rem;
//           pointer-events: none;
//         }
//         .hero-content-container {
//           width: 100%;
//           pointer-events: none;
//         }

//         /* Text block: left-aligned, vertically centered via hero-content-wrap */
//         .hero-text-block {
//           display: flex;
//           flex-direction: column;
//           align-items: flex-start;
//           gap: 1rem;
//           max-width: 40rem;
//           pointer-events: auto;
//         }

//         /* ── Label ─────────────────────────────────────────────────────────── */
//         .hero-label-row {
//           display: flex;
//           align-items: center;
//           gap: 0.75rem;
//         }
//         .hero-label-rule {
//           display: block;
//           width: 2rem;
//           height: 1px;
//           background: #ffffff;
//           flex-shrink: 0;
//         }
//         .hero-label {
//           font-size: 0.75rem; /* 12px at 1× */
//           font-family: var(--font-tenor), "Tenor Sans", serif;
//           letter-spacing: 0.18em;
//           text-transform: uppercase;
//           color: #ffffff;
//           opacity: 1;
//           font-weight: 400;
//         }

//         /* ── Headline ─────────────────────────────────────────────────────── */
//         .hero-headline {
//           /* Use Instrument Serif (loaded via next/font); fall back to system serif */
//           font-family: var(--font-instrument-serif), "Instrument Serif",
//             Georgia, "Times New Roman", serif;
//           font-weight: 400; /* lightest available in Instrument Serif */
//           font-style: normal;
//           font-size: clamp(2.75rem, calc(3vw + 1.5rem), 5.5rem);
//           line-height: 1.05;
//           letter-spacing: -0.01em;
//           color: #ffffff;
//           text-transform: none; /* sentence case */
//           margin: 0;
//           max-width: 40rem;
//         }

//         /* ── Description ──────────────────────────────────────────────────── */
//         .hero-description {
//           font-size: clamp(1rem, calc(0.3vw + 0.85rem), 1.125rem);
//           font-family: var(--font-tenor), "Tenor Sans", serif;
//           font-weight: 300;
//           line-height: 1.6;
//           color: rgba(255, 255, 255, 0.9);
//           max-width: 28rem;
//           margin: 0;
//         }

//         /* ── Hero links ───────────────────────────────────────────────────── */
//         .hero-links {
//           display: flex;
//           flex-direction: row;
//           flex-wrap: wrap;
//           gap: 1.5rem;
//           margin-top: 0.25rem;
//         }
//         @media (max-width: 23.4375rem) {
//           /* very small screens — stack links */
//           .hero-links {
//             flex-direction: column;
//             gap: 0.75rem;
//           }
//         }

//         .hero-link {
//           display: inline-flex;
//           align-items: center;
//           gap: 0.3125rem;
//           font-size: 0.75rem; /* 12px at 1× */
//           font-family: var(--font-tenor), "Tenor Sans", serif;
//           letter-spacing: 0.14em;
//           text-transform: uppercase;
//           color: #ffffff;
//           text-decoration: none;
//           background: none;
//           border: none;
//           padding: 0;
//           position: relative;
//           cursor: pointer;
//           /* Focus ring override for white surface */
//           outline-offset: 3px;
//         }
//         .hero-link:focus-visible {
//           outline: 2px solid #ffffff;
//           outline-offset: 3px;
//           border-radius: 1px;
//         }
//         /* Suppress the global .v2 a transition so we control it here */
//         .v2 .hero-link {
//           transition: none;
//         }

//         /* Underline */
//         .hero-link__text {
//           position: relative;
//           line-height: 1.4;
//         }
//         .hero-link__text::after {
//           content: "";
//           position: absolute;
//           left: 0;
//           bottom: -1px;
//           width: 100%;
//           height: 1px;
//           background: #ffffff;
//           transform: scaleX(0);
//           transform-origin: left center;
//           transition: transform 250ms ease;
//         }
//         /* Primary link: underline visible at 40% by default */
//         .hero-link[data-primary="true"] .hero-link__text::after {
//           transform: scaleX(1);
//           opacity: 0.4;
//           transition: transform 250ms ease, opacity 250ms ease;
//         }
//         /* Hover: full underline */
//         .hero-link:hover .hero-link__text::after {
//           transform: scaleX(1);
//           opacity: 1;
//         }

//         /* Arrow icon */
//         .hero-link__icon {
//           width: 0.875rem;
//           height: 0.875rem;
//           transition: transform 250ms ease;
//           flex-shrink: 0;
//         }
//         .hero-link:hover .hero-link__icon {
//           transform: translateX(4px);
//         }

//         /* ── Slide counter — bottom-right ─────────────────────────────────── */
//         .hero-counter-wrap {
//           position: absolute;
//           bottom: 2rem;
//           right: clamp(1.25rem, 3.5vw, 4.5rem);
//           z-index: 20;
//           pointer-events: none;
//         }
//         .hero-counter {
//           display: flex;
//           align-items: center;
//           gap: 0.75rem;
//         }
//         .hero-counter__label {
//           font-size: 0.75rem; /* 12px at 1× */
//           font-family: var(--font-tenor), "Tenor Sans", serif;
//           font-variant-numeric: tabular-nums;
//           font-feature-settings: "tnum";
//           color: #ffffff;
//           letter-spacing: 0.05em;
//           line-height: 1;
//           white-space: nowrap;
//         }
//         .hero-counter__track {
//           width: 3.5rem;
//           height: 1px;
//           background: rgba(255, 255, 255, 0.25);
//           overflow: hidden;
//         }
//         .hero-counter__fill {
//           height: 100%;
//           width: 100%;
//           background: #ffffff;
//           transform: scaleX(0);
//           transform-origin: left center;
//         }

//         /* ── Progress bar animation ────────────────────────────────────────── */
//         @keyframes hero-progress {
//           from { transform: scaleX(0); }
//           to   { transform: scaleX(1); }
//         }

//         /* ── Reduced-motion overrides ─────────────────────────────────────── */
//         @media (prefers-reduced-motion: reduce) {
//           .hero-slide-inner,
//           .hero-link__icon,
//           .hero-link__text::after,
//           .hero-counter__fill {
//             transition: none !important;
//             animation: none !important;
//           }
//         }
//       `}</style>
//     </>
//   );
// }

"use client";

import React, { useState, useEffect, useCallback, useRef, memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Instrument_Serif } from "next/font/google";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import type { Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectFade, Keyboard } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/effect-fade";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
  preload: true,
});

// ── Slide data ───────────────────────────────────────────────────────────────
interface HeroSlide {
  id: string;
  image: string;
  objectPosition: string;
  label: string;
  title: string;
  description: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    image: "/v2/public/hero-1.jpg",
    objectPosition: "center 30%",
    label: "New season",
    title: "Quiet luxury, redefined",
    description:
      "Architectural silhouettes in natural textiles, built to last.",
  },
  {
    id: "slide-2",
    image: "/v2/public/hero-2.jpg",
    objectPosition: "center 25%",
    label: "Tailoring",
    title: "Cut with intention",
    description: "Impeccable construction for the modern, discerning wardrobe.",
  },
  {
    id: "slide-3",
    image: "/v2/public/hero-3.jpg",
    objectPosition: "center 35%",
    label: "Atelier Velvra",
    title: "Made to be worn for years",
    description:
      "Craft that endures — tradition expressed in contemporary form.",
  },
];

const TOTAL = HERO_SLIDES.length;
const SLIDE_MS = 6500; // time the progress line takes to fill
const FADE_MS = 1000; // fade duration between slides

// ── Slide counter: the progress line is the ONLY timer ──────────────────────
interface SlideCounterProps {
  current: number;
  total: number;
  progressKey: number;
  onComplete: () => void;
}

const SlideCounter = memo(function SlideCounter({
  current,
  total,
  progressKey,
  onComplete,
}: SlideCounterProps) {
  const pad = (n: number) => String(n + 1).padStart(2, "0");

  return (
    <div className="hero-counter">
      <span className="hero-counter__label">
        {pad(current)}&thinsp;/&thinsp;{pad(total - 1)}
      </span>
      <div className="hero-counter__track" aria-hidden="true">
        <div
          key={progressKey}
          className="hero-counter__fill"
          onAnimationEnd={(e) => {
            if (e.animationName === "hero-progress") onComplete();
          }}
        />
      </div>
    </div>
  );
});

// ── Hero link with animated underline ───────────────────────────────────────
interface HeroLinkProps {
  href: string;
  label: string;
  underlineDefault?: boolean;
}

const HeroLink = memo(function HeroLink({
  href,
  label,
  underlineDefault = false,
}: HeroLinkProps) {
  return (
    <Link href={href} className="hero-link" data-primary={underlineDefault}>
      <span className="hero-link__text">{label}</span>
      <ArrowRight className="hero-link__icon" aria-hidden="true" />
    </Link>
  );
});

// ── HeroSection ──────────────────────────────────────────────────────────────
export function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [leavingSlide, setLeavingSlide] = useState<number | null>(null);
  const [progressKey, setProgressKey] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [swiper, setSwiper] = useState<SwiperType | null>(null);

  const prefersReducedMotion = useReducedMotion();
  const currentRef = useRef(0);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isPaused = hoverPaused || tabHidden;

  // Pause everything when the tab is hidden
  useEffect(() => {
    const onVisibility = () =>
      setTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Clear the timer on unmount
  useEffect(() => {
    return () => {
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    };
  }, []);

  const handleSlideChange = useCallback((s: SwiperType) => {
    const idx = s.realIndex ?? s.activeIndex;
    const prev = currentRef.current;
    if (idx === prev) return;

    currentRef.current = idx;
    setLeavingSlide(prev);
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => setLeavingSlide(null), FADE_MS);

    setCurrentSlide(idx);
    setProgressKey((k) => k + 1); // restart the line from empty
  }, []);

  // Called when the progress line is full: go to the next slide immediately
  const goNext = useCallback(() => {
    if (!swiper) return;
    swiper.slideTo((swiper.activeIndex + 1) % TOTAL);
  }, [swiper]);

  const activeSlide = HERO_SLIDES[currentSlide] ?? HERO_SLIDES[0]!;

  const containerVariants: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06 } },
  };

  const itemVariants: Variants = prefersReducedMotion
    ? { hidden: { opacity: 1, y: 0 }, show: { opacity: 1, y: 0 } }
    : {
        hidden: { opacity: 0, y: 12 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        },
      };

  return (
    <>
      <LazyMotion features={domAnimation}>
        <section
          className={`hero-section ${instrumentSerif.variable}`}
          data-paused={isPaused ? "true" : "false"}
          onMouseEnter={() => setHoverPaused(true)}
          onMouseLeave={() => setHoverPaused(false)}
          aria-label="Hero Carousel"
          aria-roledescription="carousel"
        >
          {/* Background images (Swiper fade) */}
          <div className="hero-slides" aria-hidden="true">
            <Swiper
              modules={[EffectFade, Keyboard]}
              effect="fade"
              fadeEffect={{ crossFade: true }}
              speed={FADE_MS}
              rewind={true}
              allowTouchMove
              grabCursor
              keyboard={{ enabled: true }}
              onSwiper={setSwiper}
              onSlideChange={handleSlideChange}
              className="hero-swiper"
            >
              {HERO_SLIDES.map((slide, index) => {
                const isActive = index === currentSlide;
                const isLeaving = index === leavingSlide;
                const cls = isActive
                  ? "hero-slide-inner hero-slide-inner--active"
                  : isLeaving
                    ? "hero-slide-inner hero-slide-inner--leaving"
                    : "hero-slide-inner";

                return (
                  <SwiperSlide key={slide.id} className="hero-slide-item">
                    <div className={cls}>
                      {!failedImages[slide.id] && (
                        <Image
                          src={slide.image}
                          alt={slide.title}
                          fill
                          priority={index === 0}
                          quality={75}
                          sizes="100vw"
                          style={{ objectPosition: slide.objectPosition }}
                          className="object-cover"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [slide.id]: true,
                            }))
                          }
                        />
                      )}
                    </div>
                  </SwiperSlide>
                );
              })}
            </Swiper>

            <div className="hero-tint" />
            <div className="hero-top-scrim" />
            <div className="hero-left-scrim" />
            <div className="hero-bottom-scrim" />
          </div>

          {/* Text block: left-aligned, vertically centered */}
          <div className="hero-content-wrap">
            <div className="v2-container hero-content-container">
              <m.div
                key={activeSlide.id}
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="hero-text-block"
              >
                <m.div variants={itemVariants} className="hero-label-row">
                  <span className="hero-label-rule" aria-hidden="true" />
                  <span className="hero-label">{activeSlide.label}</span>
                </m.div>

                <m.h1 variants={itemVariants} className="hero-headline">
                  {activeSlide.title}
                </m.h1>

                <m.p variants={itemVariants} className="hero-description">
                  {activeSlide.description}
                </m.p>

                <m.div variants={itemVariants} className="hero-links">
                  <HeroLink
                    href="/v2/shop"
                    label="Shop new arrivals"
                    underlineDefault
                  />
                  <HeroLink href="/v2/shop" label="Explore collection" />
                </m.div>
              </m.div>
            </div>
          </div>

          {/* Slide counter: bottom-right */}
          <div className="hero-counter-wrap" aria-hidden="true">
            <SlideCounter
              current={currentSlide}
              total={TOTAL}
              progressKey={progressKey}
              onComplete={goNext}
            />
          </div>
        </section>
      </LazyMotion>

      <style>{`
        .hero-section {
          position: relative;
          width: 100%;
          min-height: 40rem;
          height: 100svh;
          overflow: hidden;
          background: #0a0a0a;
          display: flex;
          flex-direction: column;
        }

        .hero-slides {
          position: absolute;
          inset: 0;
          z-index: 0;
          user-select: none;
        }
        .hero-swiper {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }
        .hero-swiper .swiper-slide {
          height: 100%;
        }

        /* ── Continuous zoom: linear, never stops while the slide is visible ── */
        .hero-slide-inner {
          position: relative;
          width: 100%;
          height: 100%;
          background-color: #0a0a0a;
          transform: scale(1.06);
        }
        .hero-slide-inner--active,
        .hero-slide-inner--leaving {
          animation: hero-zoom ${SLIDE_MS + FADE_MS}ms linear forwards;
          will-change: transform;
        }
        @keyframes hero-zoom {
          from { transform: scale(1.06); }
          to   { transform: scale(1); }
        }

        /* Pause zoom and progress line together */
        .hero-section[data-paused="true"] .hero-slide-inner--active,
        .hero-section[data-paused="true"] .hero-slide-inner--leaving,
        .hero-section[data-paused="true"] .hero-counter__fill {
          animation-play-state: paused;
        }

        /* ── Overlays ── */
        .hero-tint {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.12);
          pointer-events: none;
          z-index: 1;
        }
        .hero-top-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, rgba(0, 0, 0, 0.4) 0, transparent 10rem);
          pointer-events: none;
          z-index: 2;
        }
        .hero-left-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to right,
            rgba(0, 0, 0, 0.55) 0%,
            rgba(0, 0, 0, 0.2) 55%,
            transparent 100%
          );
          pointer-events: none;
          z-index: 3;
        }
        .hero-bottom-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0, 0, 0, 0.35) 0%, transparent 35%);
          pointer-events: none;
          z-index: 4;
        }
        @media (max-width: 40rem) {
          .hero-bottom-scrim {
            background: linear-gradient(to top, rgba(0, 0, 0, 0.6) 0%, transparent 70%);
          }
        }

        /* ── Content ── */
        .hero-content-wrap {
          position: absolute;
          inset: 0;
          z-index: 20;
          display: flex;
          align-items: center;
          padding-top: 7rem;
          padding-bottom: 4rem;
          pointer-events: none;
        }
        .hero-content-container {
          width: 100%;
          pointer-events: none;
        }
        .hero-text-block {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1rem;
          max-width: 40rem;
          pointer-events: auto;
        }

        .hero-label-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .hero-label-rule {
          display: block;
          width: 2rem;
          height: 1px;
          background: #ffffff;
          flex-shrink: 0;
        }
        .hero-label {
          font-size: 0.8125rem;
          font-family: var(--font-tenor);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #ffffff;
          font-weight: 500;
        }

        .hero-headline {
          font-family: var(--font-instrument-serif), "Instrument Serif",
            Georgia, "Times New Roman", serif;
          font-weight: 400;
          font-style: normal;
          font-size: clamp(2.75rem, calc(3vw + 1.5rem), 5.5rem);
          line-height: 1.05;
          letter-spacing: -0.01em;
          color: #ffffff;
          text-transform: none;
          margin: 0;
          max-width: 40rem;
        }

        .hero-description {
          font-size: clamp(1rem, calc(0.3vw + 0.85rem), 1.125rem);
          font-family: var(--font-tenor);
          font-weight: 400;
          line-height: 1.6;
          color: #ffffff;
          max-width: 28rem;
          margin: 0;
        }

        .hero-links {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          gap: 1.5rem;
          margin-top: 0.25rem;
        }
        @media (max-width: 23.4375rem) {
          .hero-links {
            flex-direction: column;
            gap: 0.75rem;
          }
        }

        .hero-link {
          display: inline-flex;
          align-items: center;
          gap: 0.3125rem;
          font-size: 0.8125rem;
          font-family: var(--font-tenor);
          letter-spacing: 0.1em;
          font-weight: 500;
          text-transform: uppercase;
          color: #ffffff;
          text-decoration: none;
          background: none;
          border: none;
          padding: 0;
          position: relative;
          cursor: pointer;
        }
        .hero-link:focus-visible {
          outline: 2px solid #ffffff;
          outline-offset: 3px;
        }
        .v2 .hero-link {
          transition: none;
        }

        .hero-link__text {
          position: relative;
          line-height: 1.4;
        }
        .hero-link__text::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -1px;
          width: 100%;
          height: 1px;
          background: #ffffff;
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 250ms ease;
        }
        .hero-link[data-primary="true"] .hero-link__text::after {
          transform: scaleX(1);
          opacity: 0.4;
          transition: transform 250ms ease, opacity 250ms ease;
        }
        .hero-link:hover .hero-link__text::after {
          transform: scaleX(1);
          opacity: 1;
        }
        .hero-link__icon {
          width: 0.875rem;
          height: 0.875rem;
          transition: transform 250ms ease;
          flex-shrink: 0;
        }
        .hero-link:hover .hero-link__icon {
          transform: translateX(4px);
        }

        /* ── Counter ── */
        .hero-counter-wrap {
          position: absolute;
          bottom: 2rem;
          right: clamp(1.25rem, 3.5vw, 4.5rem);
          z-index: 20;
          pointer-events: none;
        }
        .hero-counter {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .hero-counter__label {
          font-size: 0.8125rem;
          font-family: var(--font-tenor);
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          font-feature-settings: "tnum";
          color: #ffffff;
          letter-spacing: 0.05em;
          line-height: 1;
          white-space: nowrap;
        }
        .hero-counter__track {
          width: 3.5rem;
          height: 1px;
          background: rgba(255, 255, 255, 0.25);
          overflow: hidden;
        }
        .hero-counter__fill {
          height: 100%;
          width: 100%;
          background: #ffffff;
          transform: scaleX(0);
          transform-origin: left center;
          animation: hero-progress ${SLIDE_MS}ms linear forwards;
        }
        @keyframes hero-progress {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }

        /* Reduced motion: no zoom, no auto advance (swipe and keys still work) */
        @media (prefers-reduced-motion: reduce) {
          .hero-slide-inner,
          .hero-slide-inner--active,
          .hero-slide-inner--leaving,
          .hero-counter__fill {
            animation: none !important;
            transform: none !important;
          }
          .hero-link__icon,
          .hero-link__text::after {
            transition: none !important;
          }
        }
      `}</style>
    </>
  );
}
