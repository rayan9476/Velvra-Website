import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  searchText: "",
  recentSearches: ["Dress", "Men"],
  searchInputValue: "",
};

const searchBarSlice = createSlice({
  name: "search",
  initialState,

  reducers: {
    setSearchText(state, action) {
      state.searchText = action.payload;
    },

    setRecentSearches(state, action) {
      state.recentSearches = action.payload;
    },

    setSearchInputValue(state, action) {
      state.searchInputValue = action.payload;
    },
  },
});

export const { setSearchText, setRecentSearches, setSearchInputValue } =
  searchBarSlice.actions;

export default searchBarSlice.reducer;
