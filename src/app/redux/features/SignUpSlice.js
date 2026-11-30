import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  email: "",
  submitted: false,
};

const signUpSlice = createSlice({
  name: "signUp",

  initialState,

  reducers: {
    setEmail(state, action) {
      state.email = action.payload;
    },

    setSubmitted(state, action) {
      state.submitted = action.payload;
    },
  },
});

export const { setEmail, setSubmitted } = signUpSlice.actions;

export default signUpSlice.reducer;