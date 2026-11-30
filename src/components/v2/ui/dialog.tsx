"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/v2/utils";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 v2-dialog-overlay",
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    hideClose?: boolean;
    innerClassName?: string;
    scrollerRef?: React.Ref<HTMLDivElement>;
  }
>(
  (
    {
      className,
      innerClassName,
      scrollerRef,
      children,
      hideClose = false,
      onOpenAutoFocus,
      ...props
    },
    ref
  ) => {
    const internalPanelRef = React.useRef<HTMLDivElement | null>(null);
    const internalScrollRef = React.useRef<HTMLDivElement | null>(null);

    const setPanelRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        internalPanelRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
      },
      [ref]
    );

    const setScrollRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        internalScrollRef.current = node;
        if (typeof scrollerRef === "function") {
          scrollerRef(node);
        } else if (scrollerRef) {
          (scrollerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
      },
      [scrollerRef]
    );

    const handleOpenAutoFocus = (event: Event) => {
      event.preventDefault();
      internalPanelRef.current?.focus({ preventScroll: true });
      if (internalScrollRef.current) {
        internalScrollRef.current.scrollTop = 0;
      }
      if (onOpenAutoFocus) {
        onOpenAutoFocus(event);
      }
    };

    return (
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          ref={setPanelRef}
          tabIndex={-1}
          onOpenAutoFocus={handleOpenAutoFocus}
          className={cn(
            "v2-dialog-panel fixed z-50 flex flex-col border border-[#E2DBD0] bg-[#F5F0E8] overflow-hidden focus:outline-none focus:ring-0 [&>*]:min-w-0",
            className
          )}
          {...props}
        >
          {!hideClose && (
            <DialogPrimitive.Close className="absolute right-4 top-4 z-20 rounded-[2px] opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus-visible:outline-2 focus-visible:outline-[#141414] disabled:pointer-events-none p-1.5 bg-[#F5F0E8]">
              <X className="h-4 w-4 text-[#141414]" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          )}
          <div
            ref={setScrollRef}
            className={cn(
              "v2-scroll flex-1 flex flex-col min-w-0 p-5 sm:p-7 overflow-y-auto overscroll-contain",
              innerClassName
            )}
          >
            {/* Mobile drag-handle bar decoration (< 40rem) */}
            <div
              className="sm:hidden w-12 h-1 bg-[#D9D2C7] rounded-full mx-auto mb-3 shrink-0"
              aria-hidden="true"
            />
            {children}
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    );
  }
);
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex flex-col space-y-1.5 text-center sm:text-left min-w-0", className)}
    {...props}
  />
);
DialogHeader.displayName = "DialogHeader";

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col min-[400px]:flex-row min-[400px]:justify-end gap-2.5 sm:gap-2 pt-4 border-t border-[#E2DBD0] min-w-0 [&>*]:w-full [&>*]:min-[400px]:w-auto [&>*]:min-w-0 [&>*]:break-words [&>*]:whitespace-normal",
      className
    )}
    {...props}
  />
);
DialogFooter.displayName = "DialogFooter";

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("text-[1rem] font-semibold tracking-[0.125rem] uppercase text-[#0A0A0A] break-words", className)}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-[0.9375rem] text-[#55504A] break-words", className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
