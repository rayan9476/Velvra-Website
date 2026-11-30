import { createSlice } from "@reduxjs/toolkit";

export const collectionDetailSlice = createSlice({
  name: "collectionDetail",

  initialState: {
    wishlist: {},
    collection: {
      products: [],
      relatedCollections: [],
    },
    // activeImg: null,
    activeImages: null,
    activeIndex: 0,
    isLoading: true,
    error: null,
  },

  reducers: {
    setWishlist(state, action) {
      //   state.wishlist = action.payload;

      const productId = action.payload;

      state.wishlist[productId] = !state.wishlist[productId];
    },

    setCollection(state, action) {
      state.collection = action.payload;
      state.isLoading = false;
      state.error = null;
    },

    setActiveCollectionImg(state, action) {
      state.activeImages = action.payload;
      state.activeIndex = action.payload?.index ?? 0;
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
  setWishlist,
  setCollection,
  setActiveCollectionImg,
  setLoading,
  setError,
} = collectionDetailSlice.actions;

export default collectionDetailSlice.reducer;
