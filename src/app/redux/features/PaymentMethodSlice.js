import { createSlice } from "@reduxjs/toolkit";
const savedCards = [
  {
    id: 1,
    name: "Iris Watson",
    number: "2365 3654 2365 3698",
    expMonth: "12",
    expDate: "26",
    type: "mastercard",
    bg: "from-[#1a1a1a] to-[#2d2d2d]",
  },
  {
    id: 2,
    name: "Iris Watson",
    number: "4532 1234 5678 9010",
    expMonth: "12",
    expDate: "26",
    type: "visa",
    bg: "from-[#C9A84C] to-[#a07830]",
  },
  {
    id: 3,
    name: "Iris Watson",
    number: "3782 822463 10005",
    expMonth: "12",
    expDate: "26",
    type: "amex",
    bg: "from-[#2c3e6b] to-[#1a2547]",
  },
  {
    id: 4,
    name: "Iris Watson",
    number: "3782 822463 10005",
    // expiry: "12/26",
    expMonth: "12",
    expDate: "26",
    type: "amex",
    bg: "from-[#2c3e6b] to-[#1a2547]",
  },
];
export const paymentMethodSlice = createSlice({
  name: "paymentMethod",

  initialState: {
    form: {
      name: "",
      number: "",
      expMonth: "",
      expDate: "",
      cvv: "",
      type: "",
    },

    error: null,
    errors: {},

    paymentCards: savedCards,

    isLoading: true,
  },

  reducers: {
    setForm(state, action) {
      state.form = action.payload;
    },

    updateFormField(state, action) {
      const { field, value } = action.payload;
      state.form[field] = value;
    },

    setErrors(state, action) {
      state.errors = action.payload;
    },

    setPaymentCards(state, action) {
      state.paymentCards = action.payload;
    },

    addPaymentCard(state, action) {
      state.paymentCards.push(action.payload);
    },

    removePaymentCard(state, action) {
      console.log("payload", action.payload);
      state.paymentCards = state.paymentCards.filter(
        (card) => card.id !== action.payload,
      );

      console.log("remaining", state.paymentCards);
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
  setForm,
  updateFormField,
  setErrors,
  setPaymentCards,
  addPaymentCard,
  removePaymentCard,
  setLoading,
  setError,
} = paymentMethodSlice.actions;

export default paymentMethodSlice.reducer;
