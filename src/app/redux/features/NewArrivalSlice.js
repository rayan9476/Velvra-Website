import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  // newArrivalProducts: [],
  // lastFetched: null,
  isActiveItem: "All",
  // isLoading: true,
  // error: null,
};

const newArrivalSlice = createSlice({
  name: "newArrival",

  initialState,

  reducers: {
    // setnewArrivalProducts(state, action) {
    //   state.newArrivalProducts = action.payload;
    //   state.isLoading = false;
    //   state.error = null;
    // },

    // setLastFetched(state, action) {
    //   state.lastFetched = action.payload;
    //   state.isLoading = false;
    //   state.error = null;
    // },

    setisActiveItem(state, action) {
      state.isActiveItem = action.payload;
    },

    // setLoading(state) {
    //   state.isLoading = true;
    //   state.error = null;
    // },

    // setError(state, action) {
    //   state.error = action.payload;
    //   state.isLoading = false;
    // },
  },
});

export const {
  // setnewArrivalProducts,
  // setLastFetched,
  setisActiveItem,
  // setLoading,
  // setError,
} = newArrivalSlice.actions;

export default newArrivalSlice.reducer;
