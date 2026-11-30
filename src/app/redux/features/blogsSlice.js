import { createSlice } from "@reduxjs/toolkit";

export const blogsSlice = createSlice({
  name: "blogs",
  initialState: {
    blogsdata: [],
    offset: 4,
    hasMore: true,
    active: "",
    loadMore: false,
    isWished: {},
    lastFetched: null,
    loading: "false",
    error: null,
  },

  reducers: {
    setBlogsData(state, action) {
      state.blogsdata = action.payload;
      ((state.loading = false), (state.error = false));
    },

    setOffset(state, action) {
      state.offset = action.payload;
    },

    setHasMore(state, action) {
      state.hasMore = action.payload;
    },

    setActive(state, action) {
      state.active = action.payload;
    },

    setLoadMore(state, action) {
      state.loadMore = action.payload;
    },

    setIsWished(state, action) {
      state.isWished = action.payload;
    },

    setLastFetched(state, action) {
      state.lastFetched = action.payload;
      state.loading = false;
      state.error = null;
    },

    setLoading(state, action) {
      state.loading = true;
      state.error = null;
    },

    setError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const {
  setBlogsData,
  setOffset,
  setHasMore,
  setActive,
  setLoadMore,
  setIsWished,
  setLastFetched,
  setLoading,
  setError,
} = blogsSlice.actions;

export default blogsSlice.reducer;
