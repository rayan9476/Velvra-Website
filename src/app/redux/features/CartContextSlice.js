import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isCartOpen: false,
};

const cartContextSlice = createSlice({
  name: "cartcontext",
  initialState,

  reducers: {
    setIsCartOpen(state, action) {
      state.isCartOpen = action.payload;
    },
  },
});

export const { setIsCartOpen } = cartContextSlice.actions;

export default cartContextSlice.reducer;
