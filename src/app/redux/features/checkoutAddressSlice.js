import { createSlice } from "@reduxjs/toolkit";
const savedAddresses = [
  {
    id: 1,
    name: "Iris Watson",
    street: "606-3727 Ullamcorper. Street",
    city: "Roseville NH 11523",
    phone: "(786) 713-8616",
  },
];

const initialCart = [
  {
    id: 1,
    brand: "VELVRA",
    name: "Luxury Boucle Knit Cardigan Black",
    price: 120,
    qty: 1,
    image:
      "https://images.unsplash.com/photo-1548624313-0396a54c3b9d?w=300&q=80",
  },
  {
    id: 2,
    brand: "VELVRA",
    name: "Silk Draped Midi Dress",
    price: 180,
    qty: 1,
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=300&q=80",
  },
];

export const checkoutAddressSlice = createSlice({
  name: "checkoutAddress",

  initialState: {
    selectedAddress: savedAddresses[0].id,
    showAddForm: false,

    selectedShipping: "",
    shippingOpen: false,

    selectedPayment: "",
    paymentOpen: false,

    newAddress: {
      name: "",
      street: "",
      city: "",
      phone: "",
    },

    addresses: savedAddresses,

    editingId: null,
    editForm: {},

    cart: initialCart,

    promoApplied: false,

    isLoading: true,
    error: null,
  },

  reducers: {
    setSelectedAddress(state, action) {
      state.selectedAddress = action.payload;
    },

    setShowAddForm(state, action) {
      state.showAddForm = action.payload;
    },

    setSelectedShipping(state, action) {
      state.selectedShipping = action.payload;
    },

    setShippingOpen(state, action) {
      state.shippingOpen = action.payload;
    },

    setSelectedPayment(state, action) {
      state.selectedPayment = action.payload;
    },

    setPaymentOpen(state, action) {
      state.paymentOpen = action.payload;
    },

    setNewAddress(state, action) {
      state.newAddress = action.payload;
    },

    setAddresses(state, action) {
      state.addresses = action.payload;
    },

    addAddress(state, action) {
      state.addresses.push(action.payload);
    },

    removeAddress(state, action) {
      state.addresses = state.addresses.filter(
        (address) => address.id !== action.payload,
      );
    },

    setEditingId(state, action) {
      state.editingId = action.payload;
    },

    setEditForm(state, action) {
      state.editForm = action.payload;
    },

    setCart(state, action) {
      state.cart = action.payload;
    },

    setPromoApplied(state, action) {
      state.promoApplied = action.payload;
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
  setSelectedAddress,
  setShowAddForm,
  setSelectedShipping,
  setShippingOpen,
  setSelectedPayment,
  setPaymentOpen,
  setNewAddress,
  setAddresses,
  addAddress,
  removeAddress,
  setEditingId,
  setEditForm,
  setCart,
  setPromoApplied,
  setLoading,
  setError,
} = checkoutAddressSlice.actions;

export default checkoutAddressSlice.reducer;
