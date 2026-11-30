"use client";

import { setIsCartOpen } from "@/app/redux/features/CartContextSlice";
import { createContext, useContext } from "react";
import { useDispatch, useSelector } from "react-redux";

const CartContext = createContext();

export function CartProvider({ children }) {
  const dispatch = useDispatch();
  const { isCartOpen } = useSelector((state) => state.cartContext);

  const setCartOpen = (val) => {
    dispatch(setIsCartOpen(val));
  };

  const openCart = () => dispatch(setIsCartOpen(true));
  const closeCart = () => dispatch(setIsCartOpen(false));

  return (
    <CartContext.Provider
      value={{
        isCartOpen,
        setIsCartOpen: setCartOpen,
        openCart,
        closeCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
