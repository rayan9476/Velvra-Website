"use client";
import { useRef, useEffect } from "react";
import Link from "next/link";
import NavbarMenu from "../NavbarMenu";
import SearchBar from "../SearchBar";
import NavbarMenuListItems from "../NavbarMenuListItems";
import useSearchAnimation from "../../hooks/useSearchAnimation";
import Cart from "../Cart";
import {
  HamburgerIcon,
  SiteLogoIcon,
  SearchIcon,
  CartIcon,
} from "../icons/NavbarIcons";
import { useDispatch, useSelector } from "react-redux";
import {
  setIsMenuOpen,
  setIsSearchOpen,
} from "@/app/redux/features/NavbarSlice";
import { setIsCartOpen } from "@/app/redux/features/CartContextSlice";
import {
  setSearchInputValue,
  setRecentSearches,
} from "@/app/redux/features/SearchBarSlice";
import { setSearchQuery } from "@/app/redux/features/ProductsSlice";
import { useRouter } from "next/navigation";
import { ProfileDropdown } from "@/app/components/ui/ProfileDropdown";
import { getMe } from "@/app/lib/services";
import { setUser, clearUser } from "@/app/redux/features/authSlice";

function Navbar() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    getMe()
      .then((data) => {
        if (data?.user) dispatch(setUser(data.user));
      })
      .catch(() => {
        dispatch(clearUser());
      });
  }, [dispatch]);

  const { isMenuOpen, isSearchOpen } = useSelector((state) => state.navbar);

  const searchMenuRef = useRef(null);
  const searchWrapperRef = useRef(null);

  const { openSearch, closeSearch } = useSearchAnimation(
    searchMenuRef,
    searchWrapperRef,
  );
  const searchBtnRef = useRef(null);

  const { searchInputValue, recentSearches } = useSelector(
    (state) => state.searchBar,
  );

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInputValue.trim()) return;

    // Set in Redux
    dispatch(setSearchQuery(searchInputValue.trim()));

    // Navigate to products with search param
    router.push(
      `/products?search=${encodeURIComponent(searchInputValue.trim())}`,
    );

    closeSearch();
    dispatch(setIsSearchOpen(false));
    dispatch(setSearchInputValue(""));
  };

  return (
    <>
      <nav
        className="site_navbar fixed z-10 w-full flex items-center justify-between px-2.5 md:px-4 lg:px-5 py-4 h-[60px] lg:h-[70px] 2xl:h-[80px] 3xl:h-[90px] bg-[#E7EAEF]"
        role="navigation"
        aria-label="Primary navigation"
      >
        <div className="left_side_nav flex items-center relative z-10">
          <div className="hamburger_icon relative ">
            {!isMenuOpen && (
              <button
                type="button"
                onClick={() => dispatch(setIsMenuOpen(true))}
                aria-label="Open main menu"
                aria-controls="mobile-menu"
                aria-expanded={isMenuOpen}
                className="cursor-pointer "
              >
                <HamburgerIcon />
              </button>
            )}
          </div>
        </div>

        <Link
          href="/"
          className="site_logo absolute z-1 flex items-center justify-center w-full mx-auto text-black text-[25.2px] --font-integralCF font-bold cursor-pointer"
          aria-label="Velvra homepage"
        >
          <SiteLogoIcon />
        </Link>

        <div
          onSubmit={(e) => handleSearch(e)}
          className="right_side_nav flex items-center gap-3 fill-black relative z-20"
        >
          <NavbarMenuListItems />
          <form onSubmit={(e) => handleSearch(e)} className=" ">
            <div
              ref={searchWrapperRef}
              className="overflow-hidden w-0 flex-shrink-0"
            >
              <input
                ref={searchMenuRef}
                value={searchInputValue}
                onChange={(e) => dispatch(setSearchInputValue(e.target.value))}
                type="search"
                placeholder="Search products..."
                aria-label="Search products"
                className="search_bar hidden origin-right
    w-full md:w-[400px] lg:w-[380px] xl:w-[480px] 3xl:w-[1000px]
    px-5 py-3
    bg-gray-50
    border border-gray-200
    rounded-full
    text-sm lg:text-base

    text-gray-500            
    placeholder-gray-400      
    caret-gray-500            

    transition-all duration-300 ease-in-out

    focus:outline-none
    focus:bg-white
    focus:border-gray-400
    focus:ring-4 focus:ring-gray-200
    focus:shadow-lg
    focus:scale-[1.02]

    hover:border-gray-300
    cursor-text
"
              />
            </div>
          </form>

          <button
            ref={searchBtnRef}
            type="button"
            onClick={(e) => {
              if (!isSearchOpen) {
                dispatch(setIsSearchOpen(true));
                openSearch();
                return;
              }
              handleSearch(e);
              dispatch(
                setRecentSearches(
                  [
                    searchInputValue !== "" ? searchInputValue : null,
                    ...recentSearches,
                  ].filter(Boolean),
                ),
              );
            }}
            aria-label="Open search"
            aria-controls="search-bar"
            aria-expanded={isSearchOpen}
            className="cursor-pointer xl:pr-3"
          >
            <SearchIcon />
          </button>

          <button
            type="button"
            aria-label="Open shopping cart"
            className="cursor-pointer"
            onClick={() => dispatch(setIsCartOpen(true))}
          >
            <CartIcon />
          </button>

          {!user ? (
            <div className="flex items-center gap-2 md:gap-3 ml-1">
              <Link
                href="/login"
                className="font-[Tenor_Sans] text-[12px] md:text-[14px] lg:text-[15px] tracking-[1.5px] uppercase text-[#333333] hover:text-[#DD8560] transition-colors whitespace-nowrap"
              >
                Login
              </Link>
              <span className="text-gray-400 text-xs">/</span>
              <Link
                href="/signup"
                className="font-[Tenor_Sans] text-[12px] md:text-[14px] lg:text-[15px] tracking-[1.5px] uppercase text-[#333333] hover:text-[#DD8560] transition-colors whitespace-nowrap"
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <div className="flex items-center ml-1">
              <ProfileDropdown />
            </div>
          )}
        </div>
      </nav>

      {/* menu */}
      <NavbarMenu />

      {/* search bar */}
      <SearchBar
        triggerRef={searchMenuRef}
        closeSearch={closeSearch}
        searchBtnRef={searchBtnRef}
      />
      <Cart />
    </>
  );
}

export default Navbar;
