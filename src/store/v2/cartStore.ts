import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem, Product } from "@/types/v2";

export function getCartItemKey(productId: number, size: string, color: string): string {
  return `${productId}:${size.trim().toUpperCase()}:${color.trim().toLowerCase()}`;
}

/**
 * Check whether a product is ready to be added to cart.
 * Products must have a valid MySQL sqlId (synced from Sanity) for backend cart and order compatibility.
 */
export function canAddToCart(product: { sqlId?: number | null }): boolean {
  return typeof product.sqlId === "number" && product.sqlId > 0;
}

export interface CartStoreState {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, "key">) => boolean;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  getTotalCount: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (item) => {
        // Enforce that productId (MySQL sqlId) is present and valid
        if (!item.productId || typeof item.productId !== "number" || item.productId <= 0) {
          console.warn("Product cannot be added to cart: missing or invalid MySQL sqlId", item);
          return false;
        }

        const key = getCartItemKey(item.productId, item.size, item.color);
        set((state) => {
          const existingIndex = state.items.findIndex((i) => i.key === key);
          if (existingIndex > -1) {
            const updatedItems = [...state.items];
            const currentItem = updatedItems[existingIndex];
            if (currentItem) {
              updatedItems[existingIndex] = {
                ...currentItem,
                quantity: currentItem.quantity + item.quantity,
              };
            }
            return { items: updatedItems };
          }
          return {
            items: [...state.items, { ...item, key }],
          };
        });
        return true;
      },

      updateQuantity: (key, quantity) => {
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((i) => i.key !== key) };
          }
          return {
            items: state.items.map((i) =>
              i.key === key ? { ...i, quantity } : i
            ),
          };
        });
      },

      removeItem: (key) => {
        set((state) => ({
          items: state.items.filter((i) => i.key !== key),
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },

      getTotalCount: () => {
        return get().items.reduce((acc, item) => acc + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce(
          (acc, item) => acc + item.price * item.quantity,
          0
        );
      },
    }),
    {
      name: "velvra_v2_cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
