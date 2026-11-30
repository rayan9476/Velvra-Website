"use client";
import { useEffect, useRef, useState } from "react";
import { EllipsisVertical, TrashIcon } from "lucide-react";
import { useDispatch } from "react-redux";
import { removePaymentCard } from "../redux/features/PaymentMethodSlice";

export default function PaymentCardSwiperDropdownMenu({ card }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const dispatch = useDispatch();

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside, true);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside, true);
  }, [open]);
  return (
    <div className="relative inline-block " ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="p-1 bg-transparent border-none outline-none cursor-pointer"
      >
        <EllipsisVertical color="#fff" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40  " onClick={() => setOpen(false)}>
            <div
              className="absolute z-50 overflow-hidden right-2 top-10  w-40 rounded-lg border bg-white shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => {
                  setOpen(false);

                  dispatch(removePaymentCard(card));
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50"
              >
                <TrashIcon size={16} />
                Delete
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
