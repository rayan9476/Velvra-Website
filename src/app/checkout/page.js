"use client";
import { useEffect } from "react";
import CartContent from "../components/CartContent";
import CartFooter from "../components/CartFooter";
import PromoCode from "../components/PromoCode";
import Delivery from "../components/Delivery";
import SectionHeading from "../components/SectionHeading";
import { fetchCart, updateCartItem, removeCartItem } from "../lib/services";
import { useDispatch, useSelector } from "react-redux";
import { setItems } from "../redux/features/CartSlice";
import {
  setCart,
  setPromoOpen,
  setPromoCode,
  setPromoApplied,
  setPromoError,
} from "../redux/features/CheckoutSlice";

export default function CheckoutPage() {
  const dispatch = useDispatch();

  const { items: cartItems } = useSelector((state) => state.cart);

  const {
    cart,
    promoOpen,
    promoCode,
    promoApplied,
    promoError,
  } = useSelector((state) => state.checkout);

  // Sync Redux cart items to checkout cart if available
  useEffect(() => {
    if (cartItems && cartItems.length > 0) {
      dispatch(setCart(cartItems));
    } else {
      const loadCart = async () => {
        try {
          const data = await fetchCart();
          if (data?.cartItems?.length > 0) {
            const mapped = data.cartItems.map((o) => ({
              id: o.id,
              brand: "VELVRA",
              name: o.name,
              price: Number(o.price),
              qty: Number(o.quantity),
              image: o.image,
              product_id: o.product_id,
              size: o.size || 'M',
              color: o.color || '#111111',
            }));
            dispatch(setCart(mapped));
            dispatch(setItems(mapped));
          }
        } catch {
          // Keep current state
        }
      };
      loadCart();
    }
  }, [cartItems, dispatch]);

  const activeCart = cart && cart.length > 0 ? cart : cartItems || [];

  const updateQty = async (id, delta) => {
    const item = activeCart.find(
      (i) => String(i.id) === String(id) || String(i.product_id) === String(id),
    );
    if (!item) return;
    const newQty = item.qty + delta;
    try {
      await updateCartItem(item.product_id || item.id, newQty);
    } catch {}
    const updated = activeCart
      .map((i) =>
        String(i.id) === String(id) || (!i.id && String(i.product_id) === String(id))
          ? { ...i, qty: i.qty + delta }
          : i,
      )
      .filter((i) => i.qty > 0);
    dispatch(setCart(updated));
    dispatch(setItems(updated));
  };

  const removeItem = async (id) => {
    try {
      await removeCartItem(id);
    } catch {}
    const updated = activeCart.filter((i) => String(i.id) !== String(id));
    dispatch(setCart(updated));
    dispatch(setItems(updated));
  };

  const subtotal = activeCart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1),
    0,
  );
  const discount = promoApplied ? subtotal * 0.1 : 0;
  const delivery = 0;
  const total = subtotal - discount + delivery;

  return (
    <div
      className={`bg-white relative ${activeCart.length === 0 ? "h-screen" : "min-h-screen"} overflow-x-hidden flex flex-col  pt-4 md:pt-5 lg:pt-6 xl:pt-7 2xl:pt-8 3xl:pt-10  `}
    >
      {/* Main Content */}
      <SectionHeading title={"checkout"} />

      {/* Cart Items */}
      <CartContent
        isEmpty={activeCart.length === 0}
        items={activeCart}
        removeItem={removeItem}
        updateQty={updateQty}
        emptyText="Your checkout is empty."
        className="overflow-none"
      />

      {/* Promo Code */}
      <PromoCode
        promoOpen={promoOpen}
        setPromoOpen={setPromoOpen}
        promoCode={promoCode}
        setPromoCode={setPromoCode}
        promoApplied={promoApplied}
        setPromoApplied={setPromoApplied}
        promoError={promoError}
        setPromoError={setPromoError}
      />

      {/* Delivery */}
      <Delivery />

      {/* Discount Row */}
      {promoApplied && (
        <div className="flex items-center justify-between px-2.5  md:px-4 lg:px-5  py-4 border-b border-[#EEEEEE]">
          <span className="font-[Tenor_Sans] font-normal text-[#777777] text-[13px] md:text-[14px] tracking-wide">
            Discount (10%)
          </span>
          <span className="font-[Tenor_Sans] font-normal text-[#C9A84C] text-[13px] md:text-[14px] tracking-wide">
            -${discount.toFixed(0)}
          </span>
        </div>
      )}

      {/* FIXED BOTTOM — EST. TOTAL + CHECKOUT */}
      <CartFooter
        isEmpty={activeCart.length === 0}
        subtotal={total}
        setIsCartOpen={null}
        subtotalText={"Est. Total"}
        emptyTextbtn={"Continue Shopping"}
        notemptyTextbtn={"Checkout"}
        shippingText={false}
        className="relative pt-0 bg-white"
        link={"/checkout/address"}
      />
    </div>
  );
}
