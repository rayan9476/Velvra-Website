import { createSlice } from "@reduxjs/toolkit";

export const cartSlice = createSlice({
  name: "cart",

  initialState: {
    items: [],
    lastOrder: null,
    lastFetched: null,
    isLoading: false,
    error: null,
  },

  reducers: {
    setItems(state, action) {
      state.items = action.payload;
      state.isLoading = false;
      state.error = null;
    },

    addItem(state, action) {
      const item = action.payload;
      const itemSize = item.size || item.selectedSize || "M";
      const itemColor = item.color || item.selectedColor || "#111111";

      const existing = state.items.find(
        (i) =>
          String(i.product_id || i.id) === String(item.product_id || item.id) &&
          String(i.size || "") === String(itemSize) &&
          String(i.color || "") === String(itemColor),
      );

      if (existing) {
        existing.qty = (existing.qty || 1) + (item.qty || 1);
      } else {
        state.items.push({
          id: item.id || Date.now() + Math.random().toString(36).slice(2, 7),
          brand: item.brand || "VELVRA",
          name: item.name,
          price: Number(item.price),
          qty: item.qty || 1,
          image: item.image || (item.images && item.images[0]) || "",
          product_id: item.product_id || item.id,
          size: itemSize,
          color: itemColor,
        });
      }
      state.isLoading = false;
      state.error = null;
    },

    clearCart(state) {
      state.items = [];
    },

    setLastOrder(state, action) {
      state.lastOrder = action.payload;
    },

    setLastFetched(state, action) {
      state.lastFetched = action.payload;
      state.isLoading = false;
      state.error = null;
    },

    setLoading(state) {
      state.isLoading = true;
      state.error = null;
    },

    setError(state, action) {
      state.error = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  setItems,
  addItem,
  clearCart,
  setLastOrder,
  setLastFetched,
  setLoading,
  setError,
} = cartSlice.actions;

export default cartSlice.reducer;
