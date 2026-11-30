import { createSlice } from "@reduxjs/toolkit";

export const justForYouSlice = createSlice({
  name: "justForYou",

  initialState: {
    products: [],
    lastFetched: null,
    isLoading: true,
    error: null,
  },

  reducers: {
    setJustForYouProducts(state, action) {
      state.products = action.payload;
      state.isLoading = false;
      state.error = null;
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

export const { setJustForYouProducts, setLastFetched, setLoading, setError } =
  justForYouSlice.actions;

export default justForYouSlice.reducer;
