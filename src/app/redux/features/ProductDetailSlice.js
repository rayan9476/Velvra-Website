import { createSlice } from "@reduxjs/toolkit";

export const productDetailSlice = createSlice({
  name: "productDetail",

  initialState: {
    activeImages: null,
    activeIndex: 0,
    product: [],
    related: [],
    isLoading: true,
    error: null,
  },

  reducers: {
    setActiveImg(state, action) {
      state.activeImages = action.payload;
      state.activeIndex = action.payload?.index ?? 0;
    },

    setProducts(state, action) {
      state.product = action.payload;
      state.isLoading = false;
      state.error = null;
    },

    setRelated(state, action) {
      state.related = action.payload;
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

export const { setActiveImg, setProducts, setRelated, setLoading, setError } =
  productDetailSlice.actions;

export default productDetailSlice.reducer;
