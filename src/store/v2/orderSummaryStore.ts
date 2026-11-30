import { create } from "zustand";
import type { CartItem, PaymentMethodType } from "@/types/v2";

export interface CompletedOrderSummary {
  orderId: number;
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethodType;
  deliveryMethod: string;
  address: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    postalCode?: string;
    email: string;
  };
  createdAt: string;
}

interface OrderSummaryStoreState {
  currentSummary: CompletedOrderSummary | null;
  setSummary: (summary: CompletedOrderSummary) => void;
  getSummary: (orderNumber: string) => CompletedOrderSummary | null;
  getAndClearSummary: (orderNumber: string) => CompletedOrderSummary | null;
}

export const useOrderSummaryStore = create<OrderSummaryStoreState>((set, get) => ({
  currentSummary: null,

  setSummary: (summary) => {
    set({ currentSummary: summary });
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(`velvra_order_${summary.orderNumber}`, JSON.stringify(summary));
      } catch (err) {
        console.error("Failed to write to sessionStorage", err);
      }
    }
  },

  getSummary: (orderNumber: string) => {
    let result = get().currentSummary;
    if (result && result.orderNumber !== orderNumber) {
      result = null;
    }

    if (!result && typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem(`velvra_order_${orderNumber}`);
        if (stored) {
          result = JSON.parse(stored) as CompletedOrderSummary;
        }
      } catch (err) {
        console.error("Failed to read from sessionStorage", err);
      }
    }

    return result;
  },

  getAndClearSummary: (orderNumber: string) => {
    let result = get().currentSummary;
    if (result && result.orderNumber !== orderNumber) {
      result = null;
    }

    if (!result && typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem(`velvra_order_${orderNumber}`);
        if (stored) {
          result = JSON.parse(stored) as CompletedOrderSummary;
        }
      } catch (err) {
        console.error("Failed to read from sessionStorage", err);
      }
    }

    // Clear state
    set({ currentSummary: null });

    return result;
  },
}));
