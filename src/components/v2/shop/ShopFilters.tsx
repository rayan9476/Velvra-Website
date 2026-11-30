"use client";

import React, { useTransition, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Category } from "@/types/v2";
import type { ProductSort } from "@/sanity/lib/queries";
import { cn } from "@/lib/v2/utils";
import { ChevronDown } from "lucide-react";
interface ShopFiltersProps {
  categories: Category[];
  currentCategory?: string;
  currentSort?: ProductSort;
  inStockOnly?: boolean;
}

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name: A to Z" },
];

export function ShopFilters({
  categories,
  currentCategory = "",
  currentSort = "newest",
  inStockOnly = false,
}: ShopFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const updateFilters = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(Array.from(searchParams.entries()));

    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    const query = params.toString() ? `?${params.toString()}` : "";
    startTransition(() => {
      router.replace(`/v2/shop${query}`, { scroll: false });
    });
  };
  const [open, setOpen] = useState<boolean>(false);
  const current = SORT_OPTIONS.find((o) => o.value === currentSort);
  return (
    <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2DBD0] pb-4 mb-8">
      {/* Category Chips: "All" + each category */}
      <nav
        aria-label="Category filters"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
      >
        <button
          type="button"
          onClick={() => updateFilters({ category: null })}
          className={cn(
            "text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium py-1.5 px-3 whitespace-nowrap transition-all duration-200 border-b-2",
            !currentCategory
              ? "border-[#141414] text-[#141414] font-semibold"
              : "border-transparent text-[#55504A] hover:text-[#141414]",
          )}
        >
          All
        </button>

        {categories.map((cat) => {
          const isActive =
            currentCategory.toLowerCase() === cat.slug.toLowerCase();
          return (
            <button
              key={cat._id || cat.slug}
              type="button"
              onClick={() => updateFilters({ category: cat.slug })}
              className={cn(
                "text-[0.8125rem] uppercase tracking-[0.09375rem] font-medium py-1.5 px-3 whitespace-nowrap transition-all duration-200 border-b-2",
                isActive
                  ? "border-[#141414] text-[#141414] font-semibold"
                  : "border-transparent text-[#55504A] hover:text-[#141414]",
              )}
            >
              {cat.title}
            </button>
          );
        })}
      </nav>

      {/* Right controls: In stock toggle (desktop) and Sort select */}
      <div className="flex items-center justify-between md:justify-end gap-5">
        {/* In-stock toggle (Desktop only) */}
        <label
          htmlFor="v2-in-stock-filter"
          className="hidden md:inline-flex items-center gap-2 cursor-pointer select-none text-[0.8125rem] uppercase tracking-[0.06em] font-medium text-[#141414] hover:text-[#8A6D1F] transition-colors"
        >
          <input
            id="v2-in-stock-filter"
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) =>
              updateFilters({ stock: e.target.checked ? "1" : null })
            }
            className="w-4 h-4 rounded-none border-[#E2DBD0] text-[#141414] focus:ring-0 focus:outline-none accent-[#141414] cursor-pointer"
          />
          <span>In stock only</span>
        </label>

        {/* Sort Select */}
        {/* <div className="flex items-center gap-2">
          <label
            htmlFor="v2-sort-select"
            className="text-[0.8125rem] uppercase tracking-[0.06em] font-medium text-[#55504A] whitespace-nowrap"
          >
            Sort by:
          </label>
          <select
            id="v2-sort-select"
            value={currentSort}
            onChange={(e) =>
              updateFilters({
                sort: e.target.value === "newest" ? null : e.target.value,
              })
            }
            className="bg-[#F5F0E8] text-[#141414] border border-[#E2DBD0] rounded-none py-1.5 px-3 text-[0.8125rem] uppercase tracking-[0.06em] font-medium outline-none focus:outline-none focus:ring-0 cursor-pointer transition-colors"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div> */}
        <div className="relative w-[200px]">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-haspopup="listbox"
            className="flex w-full items-center justify-between gap-2 whitespace-nowrap bg-[#F5F0E8] text-[#141414] border border-[#E2DBD0] rounded-none py-1.5 px-3 text-[0.8125rem] uppercase tracking-[0.06em] font-medium outline-none transition-[border-color,box-shadow] duration-150 hover:border-[#BDB5A8] focus-visible:outline-none focus-visible:border-[#141414] focus-visible:shadow-[0_0_0_3px_rgba(20,20,20,0.10)]"
          >
            <span>{current?.label}</span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </button>

          {open && (
            <ul
              role="listbox"
              className="absolute left-0 right-0 z-30 mt-1 bg-[#F5F0E8] border border-[#E2DBD0] shadow-md"
            >
              {SORT_OPTIONS.map((opt) => (
                <li key={opt.value}>
                  <button
                    type="button"
                    onClick={() => {
                      updateFilters({
                        sort: opt.value === "newest" ? null : opt.value,
                      });
                      setOpen(false);
                    }}
                    className="w-full whitespace-nowrap text-left px-3 py-1.5 text-[0.8125rem] uppercase tracking-[0.06em] hover:bg-[#E2DBD0]"
                  >
                    {opt.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
