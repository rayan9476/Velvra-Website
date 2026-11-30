"use client";

import React, { useState, useRef, useEffect, useId } from "react";
import { PAKISTAN_CITIES, OTHER_CITY_OPTION } from "@/lib/v2/shippingRules";
import { Input } from "@/components/v2/ui/input";
import { Label } from "@/components/v2/ui/label";
import { ChevronDown, Search, Check, X } from "lucide-react";
import { FieldError } from "@/components/v2/ui/field-error";
import { cn } from "@/lib/v2/utils";

interface CityComboboxProps {
  value: string;
  onChange: (city: string) => void;
  onBlur?: () => void;
  error?: string;
  disabled?: boolean;
}

export function CityCombobox({
  value,
  onChange,
  onBlur,
  error,
  disabled,
}: CityComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  // Check if current value is in predefined list
  const isPredefined = PAKISTAN_CITIES.includes(value as typeof PAKISTAN_CITIES[number]);
  const isOther = Boolean(value && !isPredefined) || (!value && false);
  const [showOtherInput, setShowOtherInput] = useState<boolean>(isOther);
  const [otherCityText, setOtherCityText] = useState<string>(isPredefined ? "" : value);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const otherInputRef = useRef<HTMLInputElement>(null);

  const listboxId = useId();

  // Keep state in sync with external value
  useEffect(() => {
    if (value && !PAKISTAN_CITIES.includes(value as typeof PAKISTAN_CITIES[number])) {
      setShowOtherInput(true);
      setOtherCityText(value);
    } else if (PAKISTAN_CITIES.includes(value as typeof PAKISTAN_CITIES[number])) {
      setShowOtherInput(false);
      setOtherCityText("");
    }
  }, [value]);

  // Filter cities by search query
  const filteredCities = PAKISTAN_CITIES.filter((city) =>
    city.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        if (isOpen) {
          setIsOpen(false);
          onBlur?.();
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onBlur]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setActiveIndex(-1);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Scroll active item into view
  useEffect(() => {
    if (isOpen && activeIndex >= 0 && listboxRef.current) {
      const activeEl = listboxRef.current.children[activeIndex] as HTMLElement | null;
      activeEl?.scrollIntoView({ block: "nearest" });
    }
  }, [isOpen, activeIndex]);

  const selectCity = (city: string) => {
    setShowOtherInput(false);
    setOtherCityText("");
    onChange(city);
    setIsOpen(false);
    setSearchQuery("");
    triggerRef.current?.focus();
  };

  const selectOther = () => {
    setShowOtherInput(true);
    onChange(otherCityText || "");
    setIsOpen(false);
    setSearchQuery("");
    setTimeout(() => {
      otherInputRef.current?.focus();
    }, 50);
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsOpen(true);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    const totalItems = filteredCities.length + 1; // +1 for "Other city"

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1 >= totalItems ? 0 : prev + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? totalItems - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < filteredCities.length) {
        selectCity(filteredCities[activeIndex]);
      } else if (activeIndex === filteredCities.length) {
        selectOther();
      } else if (filteredCities.length === 1) {
        selectCity(filteredCities[0]);
      } else if (filteredCities.length === 0) {
        selectOther();
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === "Tab") {
      setIsOpen(false);
      onBlur?.();
    }
  };

  const handleOtherCityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setOtherCityText(text);
    onChange(text);
  };

  return (
    <div ref={containerRef} className="space-y-2">
      <div className="relative">
        {/* Combobox Trigger Button */}
        <button
          ref={triggerRef}
          type="button"
          id="city"
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          aria-label="City"
          disabled={disabled}
          onClick={() => {
            if (!disabled) setIsOpen((prev) => !prev);
          }}
          onKeyDown={handleTriggerKeyDown}
          onBlur={() => {
            if (!isOpen) onBlur?.();
          }}
          aria-invalid={Boolean(error && !showOtherInput)}
          aria-describedby={error ? "city-combobox-error" : undefined}
          className={cn(
            "flex h-12 w-full items-center justify-between rounded-[2px] border bg-white px-4 py-2 text-left text-[0.875rem] transition-[border-color,box-shadow] duration-150 hover:border-[#BDB5A8] focus-visible:outline-none focus-visible:border-[#141414] focus-visible:shadow-[0_0_0_3px_rgba(20,20,20,0.10)]",
            error && !showOtherInput
              ? "border-[#B3261E] focus-visible:shadow-[0_0_0_3px_rgba(179,38,30,0.12)] shadow-[0_0_0_3px_rgba(179,38,30,0.12)]"
              : "border-[#D9D2C7]",
            disabled && "cursor-not-allowed opacity-60"
          )}
        >
          <span className={value ? "text-[#0A0A0A]" : "text-[#A09A8F]"}>
            {showOtherInput
              ? otherCityText
                ? `Other: ${otherCityText}`
                : "Other city (specify below)"
              : value || "Select your city..."}
          </span>
          <ChevronDown
            className={cn(
              "w-4 h-4 text-[#55504A] transition-transform duration-200",
              isOpen && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>

        {/* Dropdown Popover */}
        {isOpen && (
          <div
            className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 rounded-[2px] border border-[#E2DBD0] bg-white shadow-lg overflow-hidden flex flex-col"
          >
            {/* Search filter input */}
            <div className="p-2 border-b border-[#E2DBD0] flex items-center gap-2 bg-[#F5F0E8]/40">
              <Search className="w-4 h-4 text-[#55504A] flex-shrink-0" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search Pakistan city..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveIndex(-1);
                }}
                onKeyDown={handleSearchKeyDown}
                className="w-full bg-transparent text-[0.875rem] text-[#0A0A0A] placeholder:text-[#A09A8F] focus:outline-none"
                aria-label="Filter cities"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="p-1 hover:text-[#0A0A0A] text-[#55504A]"
                  aria-label="Clear city search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Listbox */}
            <ul
              ref={listboxRef}
              id={listboxId}
              role="listbox"
              aria-label="Pakistan cities"
              className="max-h-52 overflow-y-auto divide-y divide-[#E2DBD0]/40 py-1"
            >
              {filteredCities.map((city, idx) => {
                const isSelected = value === city && !showOtherInput;
                const isHighlighted = activeIndex === idx;
                return (
                  <li
                    key={city}
                    id={`city-opt-${idx}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => selectCity(city)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={cn(
                      "flex items-center justify-between px-3.5 py-2 text-[0.875rem] cursor-pointer transition-colors select-none",
                      isHighlighted
                        ? "bg-[#EBE5DC] text-[#0A0A0A]"
                        : isSelected
                        ? "bg-[#F5F0E8] font-medium text-[#0A0A0A]"
                        : "text-[#33302C] hover:bg-[#F5F0E8]"
                    )}
                  >
                    <span>{city}</span>
                    {isSelected && <Check className="w-4 h-4 text-[#0A0A0A]" aria-hidden="true" />}
                  </li>
                );
              })}

              {/* "Other city" option */}
              <li
                id={`city-opt-${filteredCities.length}`}
                role="option"
                aria-selected={showOtherInput}
                onClick={selectOther}
                onMouseEnter={() => setActiveIndex(filteredCities.length)}
                className={cn(
                  "flex items-center justify-between px-3.5 py-2.5 text-[0.875rem] cursor-pointer transition-colors border-t border-[#E2DBD0] select-none font-medium",
                  activeIndex === filteredCities.length
                    ? "bg-[#EBE5DC] text-[#0A0A0A]"
                    : showOtherInput
                    ? "bg-[#F5F0E8] text-[#0A0A0A]"
                    : "text-[#0A0A0A] hover:bg-[#F5F0E8]"
                )}
              >
                <span>+ {OTHER_CITY_OPTION}</span>
                {showOtherInput && <Check className="w-4 h-4 text-[#0A0A0A]" aria-hidden="true" />}
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Revealed text input when "Other city" is selected */}
      {showOtherInput && (
        <div className="space-y-1.5 pt-1 animate-in fade-in-50 duration-200">
          <Label htmlFor="other-city-input" className="text-[0.75rem] uppercase tracking-wider text-[#55504A]">
            Specify City Name *
          </Label>
          <Input
            ref={otherInputRef}
            id="other-city-input"
            type="text"
            placeholder="Enter city name (e.g. Gilgit, Kotli, Swat)"
            value={otherCityText}
            onChange={handleOtherCityChange}
            onBlur={onBlur}
            autoComplete="address-level2"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "city-combobox-error" : undefined}
          />
          <p className="text-[0.6875rem] text-[#55504A]">
            2-60 letters, spaces, or hyphens.
          </p>
        </div>
      )}

      {/* FieldError */}
      <FieldError id="city-combobox-error" message={error} />
    </div>
  );
}
