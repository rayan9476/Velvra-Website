"use client";

import React, { useEffect, useRef, useState, useId, useCallback } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/v2/utils";

export interface SlidePanelProps {
  open: boolean;
  onClose: () => void;
  side?: "left" | "right";
  label: string;
  children: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
  closeButtonLabel?: string;
}

// Global reference count for scroll locking across multiple panels
let activeLockCount = 0;

function acquireScrollLock() {
  if (typeof document === "undefined") return;
  if (activeLockCount === 0) {
    document.documentElement.classList.add("v2-scroll-locked");
    document.body.classList.add("v2-scroll-locked");
  }
  activeLockCount++;
}

function releaseScrollLock() {
  if (typeof document === "undefined") return;
  activeLockCount = Math.max(0, activeLockCount - 1);
  if (activeLockCount === 0) {
    document.documentElement.classList.remove("v2-scroll-locked");
    document.body.classList.remove("v2-scroll-locked");
  }
}

export function SlidePanel({
  open,
  onClose,
  side = "right",
  label,
  children,
  className,
  showCloseButton = true,
  closeButtonLabel,
}: SlidePanelProps) {
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // 1. Mutual exclusivity: Ensure only one SlidePanel is open at any time
  useEffect(() => {
    if (!open) return;

    const handleOtherPanelOpen = (e: CustomEvent<string>) => {
      if (e.detail !== panelId) {
        onClose();
      }
    };

    window.addEventListener(
      "v2:open-slide-panel",
      handleOtherPanelOpen as EventListener
    );
    window.dispatchEvent(
      new CustomEvent("v2:open-slide-panel", { detail: panelId })
    );

    return () => {
      window.removeEventListener(
        "v2:open-slide-panel",
        handleOtherPanelOpen as EventListener
      );
    };
  }, [open, panelId, onClose]);

  // 2. will-change: transform only while opening or closing, then remove it
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    setIsAnimating(true);
    const timer = setTimeout(() => {
      setIsAnimating(false);
    }, 320);

    return () => {
      clearTimeout(timer);
    };
  }, [open]);

  // 3. Body scroll locking with existing .v2-scroll-locked class
  useEffect(() => {
    if (!open) return;
    acquireScrollLock();
    return () => {
      releaseScrollLock();
    };
  }, [open]);

  // 4. Focus management: store previous active element, focus into panel on open, return on close
  useEffect(() => {
    if (open) {
      triggerElementRef.current = document.activeElement as HTMLElement | null;

      // Move focus into the panel
      const focusTimer = setTimeout(() => {
        if (!panelRef.current) return;
        const focusable = panelRef.current.querySelector<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable) {
          focusable.focus();
        } else {
          panelRef.current.focus();
        }
      }, 50);

      return () => {
        clearTimeout(focusTimer);
      };
    } else {
      if (triggerElementRef.current && document.contains(triggerElementRef.current)) {
        triggerElementRef.current.focus();
      }
    }
  }, [open]);

  // 5. Escape key listener
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  // 6. Simple Focus Trap: Tab key stays inside panel while open
  const handleTrapKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key !== "Tab" || !panelRef.current) return;

      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );

      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const firstElement = focusables[0];
      const lastElement = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    },
    []
  );

  return (
    <>
      {/* Overlay — plain div fading with opacity only (no backdrop-blur) */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "v2-slide-overlay",
          open && "is-open"
        )}
      />

      {/* SlidePanel — always mounted, hidden and inert when closed */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        data-side={side}
        inert={!open ? true : undefined}
        onKeyDown={handleTrapKeyDown}
        className={cn(
          "v2-slide-panel",
          open && "is-open",
          isAnimating && "is-animating",
          className
        )}
      >
        {/* Visible close button with accessible aria-label */}
        {showCloseButton && (
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={closeButtonLabel || `Close ${label}`}
            className="absolute top-5 right-5 z-20 p-1.5 rounded-[2px] text-[#55504A] hover:text-[#141414] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {children}
      </div>
    </>
  );
}

export default SlidePanel;
