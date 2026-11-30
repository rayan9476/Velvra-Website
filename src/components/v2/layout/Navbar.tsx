"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LazyMotion,
  domAnimation,
  m,
  useScroll,
  useMotionValueEvent,
  AnimatePresence,
} from "framer-motion";
import {
  ShoppingBag,
  User as UserIcon,
  Menu,
  LogOut,
  Package,
  Shield,
  ChevronDown,
  Truck,
  RotateCcw,
  CreditCard,
} from "lucide-react";
import type { Category } from "@/types/v2";
import { useAuthStore } from "@/store/v2/authStore";
import { useCartStore } from "@/store/v2/cartStore";
import { SlidePanel } from "@/components/v2/ui/SlidePanel";
import { cn } from "@/lib/v2/utils";
import { toast } from "sonner";

interface NavbarProps {
  categories?: Category[];
}

const ANNOUNCEMENTS = [
  {
    text: "Complimentary delivery on orders over Rs. 10,000",
    mobileText: "Free delivery over Rs. 10,000",
    icon: Truck,
  },
  {
    text: "Cash on delivery available nationwide",
    mobileText: "Cash on delivery available",
    icon: CreditCard,
  },
  {
    text: "Effortless 7-day complimentary returns",
    mobileText: "Easy 7-day returns",
    icon: RotateCcw,
  },
];

export function Navbar({ categories = [] }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const logout = useAuthStore((state) => state.logout);

  const openCart = useCartStore((state) => state.openCart);
  const isCartOpen = useCartStore((state) => state.isOpen);
  const closeCart = useCartStore((state) => state.closeCart);
  const totalCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );

  const [isScrolled, setIsScrolled] = useState(false);
  const isScrolledRef = useRef(false);

  // Mobile panel state: SlidePanel is always mounted
  const [mobileOpen, setMobileOpen] = useState(false);

  // Mutual exclusivity: opening cart closes mobile menu
  useEffect(() => {
    if (isCartOpen) {
      setMobileOpen(false);
    }
  }, [isCartOpen]);

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  // Rotating Announcement Bar Index
  const [activeAnnouncement, setActiveAnnouncement] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveAnnouncement((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  // Check auth once on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Click outside account dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    }
    if (accountMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [accountMenuOpen]);

  const openMobile = useCallback(() => {
    closeCart();
    setMobileOpen(true);
  }, [closeCart]);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    closeMobile();
  }, [pathname, closeMobile]);

  // Passive scroll threshold
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    const nextScrolled = latest > 40;
    if (nextScrolled !== isScrolledRef.current) {
      isScrolledRef.current = nextScrolled;
      setIsScrolled(nextScrolled);
    }
  });

  const isHome = pathname === "/v2" || pathname === "/v2/";
  const isTransparent = isHome && !isScrolled;

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    try {
      await logout();
      toast.success("Signed out successfully");
      router.push("/v2");
    } catch {
      toast.error("Error signing out");
    }
  };

  const CurrentAnnouncementIcon =
    ANNOUNCEMENTS[activeAnnouncement]?.icon || Truck;

  return (
    <LazyMotion features={domAnimation}>
      {/* ── Fixed Header ───────────────────────────────────────── */}
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-colors duration-300",
          isTransparent
            ? "bg-transparent"
            : "bg-[#F5F0E8] text-[#141414] border-b border-[#E2DBD0] shadow-[0_1px_2px_0_rgba(0,0,0,0.02)]",
        )}
      >
        {/* 1. Announcement Bar — exact dark colors, no opacity */}
        <div className="w-full bg-[#141414] text-[#FAF8F5] border-b border-[#222222] py-2 px-2 sm:px-4 text-center select-none overflow-hidden">
          <div className="w-[min(100%,90rem)] mx-auto flex items-center justify-center gap-1.5 sm:gap-2 text-[0.75rem] sm:text-[0.8125rem] uppercase tracking-[0.05em] sm:tracking-[0.09375rem] font-medium min-w-0">
            <CurrentAnnouncementIcon className="w-3.5 h-3.5 text-[#C9A84C] flex-shrink-0 hidden min-[360px]:inline-block v2-announcement-icon" />
            <m.span
              key={activeAnnouncement}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.3 }}
              className="truncate whitespace-nowrap text-ellipsis min-w-0"
            >
              <span className="sm:hidden">
                {ANNOUNCEMENTS[activeAnnouncement]?.mobileText}
              </span>
              <span className="hidden sm:inline">
                {ANNOUNCEMENTS[activeAnnouncement]?.text}
              </span>
            </m.span>
          </div>
        </div>

        {/* 2. Main Navigation Bar */}
        <div
          className={cn(
            "w-[min(100%,90rem)] mx-auto px-3 sm:px-8 lg:px-12 grid grid-cols-[1fr_auto_1fr] sm:flex items-center sm:justify-between transition-[height] duration-300 relative",
            isScrolled
              ? "h-[4rem] sm:h-[4.25rem]"
              : "h-[4.875rem] sm:h-[5.25rem]",
            isTransparent ? "text-[#FFFFFF]" : "text-[var(--foreground)]",
          )}
        >
          {/* Left: Mobile hamburger and desktop categories */}
          <div className="flex items-center justify-start min-w-0 sm:gap-8">
            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={openMobile}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="v2-mobile-panel"
              className={cn(
                "xl:hidden p-3 sm:p-2 -ml-2 rounded-[2px] inline-flex items-center justify-center min-w-[44px] min-h-[44px] transition-colors hover:text-[#8A6D1F] focus-visible:outline-2 focus-visible:outline-offset-2",
                isTransparent
                  ? "focus-visible:outline-white"
                  : "focus-visible:outline-[#141414]",
              )}
            >
              <Menu className="w-5 h-5 flex-shrink-0" />
            </button>

            {/* Desktop nav links */}
            <nav
              role="navigation"
              aria-label="Primary navigation"
              className="hidden xl:flex items-center space-x-7 2xl:space-x-9 3xl:space-x-11"
            >
              <Link
                href="/v2/shop"
                className={cn(
                  "text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium py-1 v2-nav-link",
                  isTransparent ? "text-[#FFFFFF]" : "text-[var(--foreground)]",
                )}
              >
                Shop
              </Link>

              {categories.slice(0, 5).map((category) => (
                <Link
                  key={category._id || category.slug}
                  href={`/v2/shop?category=${encodeURIComponent(category.slug)}`}
                  className={cn(
                    "text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium py-1 v2-nav-link",
                    isTransparent
                      ? "text-[#FFFFFF]"
                      : "text-[var(--foreground)]",
                  )}
                >
                  {category.title}
                </Link>
              ))}
            </nav>
          </div>

          {/* Center: Brand Wordmark */}
          <div className="flex items-center justify-center min-w-0 sm:absolute sm:left-1/2 sm:-translate-x-1/2">
            <Link
              href="/v2"
              aria-label="VELVRA Home"
              className={cn(
                "font-heading text-[clamp(1rem,5.2vw,1.5rem)] sm:text-xl lg:text-2xl 2xl:text-3xl font-bold tracking-[0.14em] min-[360px]:tracking-[0.18em] sm:tracking-[0.25em] uppercase select-none whitespace-nowrap v2-nav-link",
                isTransparent ? "text-[#FFFFFF]" : "text-[var(--foreground)]",
              )}
            >
              VELVRA
            </Link>
          </div>

          {/* Right: Account and Cart */}
          <div className="flex items-center justify-end min-w-0 gap-1 sm:gap-0 sm:space-x-5 2xl:space-x-7">
            {/* Account Menu */}
            <div className="relative" ref={accountRef}>
              {user ? (
                <div>
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                    aria-label="Open user menu"
                    aria-expanded={accountMenuOpen}
                    // className="flex items-center gap-1 p-3 sm:p-2 rounded-[2px] min-w-[44px] min-h-[44px] justify-center transition-colors hover:text-[#8A6D1F] focus-visible:outline-2 focus-visible:outline-offset-2"

                    className="flex items-center gap-1 p-3 sm:p-2 rounded-[2px] min-w-[44px] min-h-[44px] justify-center transition-colors duration-200 hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <UserIcon className="w-5 h-5 2xl:w-6 2xl:h-6 flex-shrink-0" />
                    <ChevronDown
                      className={cn(
                        "w-3.5 h-3.5 text-current flex-shrink-0 hidden min-[400px]:inline-block v2-account-chevron transition-transform duration-200",
                        accountMenuOpen && "rotate-180"
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {accountMenuOpen && (
                      <m.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute right-0 mt-2 w-56 bg-[#F5F0E8] border border-[#E2DBD0] shadow-xl rounded-[2px] py-2 z-50 text-[#141414]"
                      >
                        <div className="px-4 py-2 border-b border-[#E2DBD0] text-left">
                          <p className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] font-medium">
                            Signed in as
                          </p>
                          <p className="text-[0.8125rem] font-semibold text-[#141414] truncate">
                            {user.name || user.email}
                          </p>
                        </div>

                        <div className="py-1">
                          <Link
                            href="/v2/account/orders"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#141414] hover:bg-[#EBE5DC] transition-colors"
                          >
                            <Package className="w-4 h-4 text-[#55504A]" />
                            My Orders
                          </Link>

                          <Link
                            href="/v2/account/profile"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#141414] hover:bg-[#EBE5DC] transition-colors"
                          >
                            <UserIcon className="w-4 h-4 text-[#55504A]" />
                            Profile
                          </Link>

                          {user.role === "admin" && (
                            <Link
                              href="/admin"
                              onClick={() => setAccountMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#8A6D1F] hover:bg-[#EBE5DC] transition-colors font-semibold"
                            >
                              <Shield className="w-4 h-4 text-[#8A6D1F]" />
                              Admin Panel
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#141414] hover:bg-[#EBE5DC] transition-colors text-left"
                          >
                            <LogOut className="w-4 h-4 text-[#55504A]" />
                            Logout
                          </button>
                        </div>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  href="/v2/login"
                  aria-label="Sign in to your account"
                  className="p-3 sm:p-2 rounded-[2px] min-w-[44px] min-h-[44px] inline-flex items-center justify-center transition-colors duration-200 hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <UserIcon className="w-5 h-5 2xl:w-6 2xl:h-6 flex-shrink-0" />
                </Link>
              )}
            </div>

            {/* Shopping Bag Button */}
            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag with ${totalCount} items`}
              // className="relative p-3 sm:p-2 rounded-[2px] min-w-[44px] min-h-[44px] inline-flex items-center justify-center transition-colors hover:text-[#8A6D1F] focus-visible:outline-2 focus-visible:outline-offset-2"
              className="relative p-3 sm:p-2 rounded-[2px] min-w-[44px] min-h-[44px] inline-flex items-center justify-center transition-colors duration-200 hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <ShoppingBag className="w-5 h-5 2xl:w-6 2xl:h-6 flex-shrink-0" />
              {totalCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[1.0625rem] h-[1.0625rem] px-1 rounded-full bg-[#141414] text-[#FAF8F5] text-[0.6875rem] font-bold flex items-center justify-center leading-none">
                  {totalCount > 99 ? "99+" : totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Menu (SlidePanel) ─────────────────────────────── */}
      <SlidePanel
        open={mobileOpen}
        onClose={closeMobile}
        side="left"
        label="Mobile Navigation"
        className="xl:hidden justify-between p-7"
      >
        <div>
          {/* Panel header */}
          <div className="flex items-center justify-between pb-6 border-b border-[#E2DBD0] pr-8">
            <span className="font-heading text-lg tracking-[0.25em] text-[#141414] font-bold">
              VELVRA
            </span>
          </div>

          {/* Staggered Navigation Links */}
          <nav className="flex flex-col space-y-4 pt-6">
            <Link
              href="/v2/shop"
              onClick={closeMobile}
              className="text-base font-heading uppercase tracking-[0.15625rem] text-[#141414] block py-1 v2-mobile-nav-link"
              style={{ "--stagger": "80" } as React.CSSProperties}
            >
              All Collections
            </Link>

            {categories.map((category, index) => (
              <Link
                key={category._id || category.slug}
                href={`/v2/shop?category=${encodeURIComponent(category.slug)}`}
                onClick={closeMobile}
                className="text-[0.8125rem] font-medium uppercase tracking-[0.09375rem] text-[#141414] block py-1 v2-mobile-nav-link"
                style={
                  {
                    "--stagger": String(120 + index * 40),
                  } as React.CSSProperties
                }
              >
                {category.title}
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom Client Actions */}
        <div className="border-t border-[#E2DBD0] pt-6 space-y-4">
          {user ? (
            <div className="space-y-3">
              <p className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] font-medium">
                Signed in as{" "}
                <span className="text-[#141414] font-semibold">
                  {user.name || user.email}
                </span>
              </p>
              <div className="flex flex-col space-y-2.5">
                <Link
                  href="/v2/account/orders"
                  onClick={closeMobile}
                  className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#141414] hover:text-[#8A6D1F] transition-colors"
                >
                  My Orders
                </Link>

                <Link
                  href="/v2/account/profile"
                  onClick={closeMobile}
                  className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#141414] hover:text-[#8A6D1F] transition-colors"
                >
                  Profile
                </Link>

                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={closeMobile}
                    className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#8A6D1F] font-semibold"
                  >
                    Admin Panel
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => {
                    closeMobile();
                    handleLogout();
                  }}
                  className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#55504A] hover:text-[#141414] transition-colors text-left pt-1"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <Link
              href="/v2/login"
              onClick={closeMobile}
              className="inline-block w-full text-center py-3 border border-[#141414] text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium text-[#141414] hover:bg-[#141414] hover:text-[#F5F0E8] transition-colors"
            >
              Sign In
            </Link>
          )}

          <p className="text-[0.8125rem] uppercase tracking-[0.09375rem] text-[#55504A] font-medium pt-1">
            Bespoke Modern Apparel
          </p>
        </div>
      </SlidePanel>
    </LazyMotion>
  );
}
