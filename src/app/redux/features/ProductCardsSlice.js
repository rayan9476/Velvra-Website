import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isWished: {},
};

const productCardsSlice = createSlice({
  name: "productCards",
  initialState,
  reducers: {
    toggleWish(state, action) {
      const id = action.payload;
      state.isWished[id] = !state.isWished[id];
    },
  },
});

export const { toggleWish } = productCardsSlice.actions;
export default productCardsSlice.reducer;
