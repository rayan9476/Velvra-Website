import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  selectedRating: null,
  submitted: false,
  showError: false,
};

const paymentSuccessModalSlice = createSlice({
  name: "paymentSuccessModal",

  initialState,

  reducers: {
    setSelectedRating(state, action) {
      state.selectedRating = action.payload;
    },

    setSubmitted(state, action) {
      state.submitted = action.payload;
    },

    setShowError(state, action) {
      state.showError = action.payload;
    },

    resetRating(state) {
      state.selectedRating = null;
      state.submitted = false;
      state.showError = false;
    },
  },
});

export const { setSelectedRating, setSubmitted, setShowError, resetRating } =
  paymentSuccessModalSlice.actions;

export default paymentSuccessModalSlice.reducer;
