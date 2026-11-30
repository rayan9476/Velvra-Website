"use client";
import { useRef, useEffect } from "react";
import useSlideAnimation from "../hooks/useSlideAnimation";
import CartFooter from "./CartFooter";
import CartHeader from "./CartHeader";
import CartContent from "./CartContent";
import { useDispatch, useSelector } from "react-redux";
import { fetchCart, updateCartItem, removeCartItem } from "../lib/services";
import {
  setItems,
  setLastFetched,
  setLoading,
} from "../redux/features/CartSlice";

export default function Cart() {
  const dispatch = useDispatch();

  const { items, lastFetched, isLoading } = useSelector(
    (state) => state.cart,
  );

  const { isCartOpen } = useSelector((state) => state.cartContext);

  const updateQty = async (id, delta) => {
    const item = items.find(
      (i) => String(i.id) === String(id) || String(i.product_id) === String(id),
    );
    if (!item) return;

    const newQty = item.qty + delta;

    try {
      await updateCartItem(item.product_id || item.id, newQty);
    } catch {
      // Local state update proceeds even if API is offline
    }

    dispatch(
      setItems(
        items
          .map((i) =>
            String(i.id) === String(id) || (!i.id && String(i.product_id) === String(id))
              ? { ...i, qty: i.qty + delta }
              : i,
          )
          .filter((i) => i.qty > 0),
      ),
    );
  };

  const removeItem = async (id) => {
    try {
      await removeCartItem(id);
    } catch {
      // Local state update
    }
    dispatch(setItems(items.filter((i) => String(i.id) !== String(id))));
  };

  const subtotal = items.reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.qty) || 1), 0);
  const isEmpty = items.length === 0;

  const cartRef = useRef(null);
  useSlideAnimation(isCartOpen, cartRef, "left");

  useEffect(() => {
    const load = async () => {
      try {
        const now = Date.now();
        if (
          items.length > 0 &&
          lastFetched &&
          now - lastFetched < 5 * 60 * 1000
        ) {
          return;
        }

        dispatch(setLoading());
        const data = await fetchCart();

        if (data && data.cartItems && data.cartItems.length > 0) {
          const mapped = data.cartItems.map((o) => ({
            id: o.id,
            brand: "VELVRA",
            name: o.name,
            price: Number(o.price),
            qty: Number(o.quantity),
            image: o.image,
            product_id: o.product_id,
            size: o.size || "M",
            color: o.color || "#111111",
          }));

          dispatch(setItems(mapped));
        }

        dispatch(setLastFetched(now));
      } catch {
        // Guest user or offline, keep local state
      }
    };

    load();
  }, []);

  return (
    <div
      ref={cartRef}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      className={`fixed inset-0 w-full h-full z-20 flex  overflow-hidden transform -translate-x-[100%] 
         ${isCartOpen ? "pointer-events-auto " : "pointer-events-none "}
       `}
    >
      <aside
        className="relative flex flex-col bg-white
          w-full   
          h-full shadow-2xl font-[Tenor_Sans] font-normal"
      >
        <CartHeader />

        <CartContent
          isEmpty={isEmpty}
          items={items}
          removeItem={removeItem}
          updateQty={updateQty}
        />

        <CartFooter isEmpty={isEmpty} subtotal={subtotal} link="/checkout" />
      </aside>
    </div>
  );
}
