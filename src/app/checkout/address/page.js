"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import CartFooter from "@/app/components/CartFooter";
import ShippingAddress from "@/app/components/ShippingAddress";
import CartContent from "@/app/components/CartContent";
import PaymentMethod from "@/app/components/PaymentMethods";
import ShippingMethod from "@/app/components/ShippingMethods";
import SectionHeading from "@/app/components/SectionHeading";
import PaymentSuccessModal from "@/app/components/PaymentSuccessModal";
import PaymentFailedModal from "@/app/components/PaymentFailedModal";
import JazzCashModal from "@/app/components/JazzCashModal";
import { useDispatch, useSelector } from "react-redux";
import { clearCart, setItems, setLastOrder } from "@/app/redux/features/CartSlice";
import { placeOrder } from "@/app/lib/services";
import { resetRating } from "@/app/redux/features/PaymentSuccessModalSlice";
import {
  setAddresses,
  setCart,
  setEditForm,
  setEditingId,
  setNewAddress,
  setPaymentOpen,
  setSelectedAddress,
  setSelectedPayment,
  setSelectedShipping,
  setShippingOpen,
  setShowAddForm,
} from "@/app/redux/features/checkoutAddressSlice";

const addressSchema = z.object({
  id: z.any().refine((val) => val !== null && val !== undefined, {
    message: "Please fill in your address",
  }),
  street: z.string().trim().min(1, { message: "Please fill in your address" }),
  city: z.string().trim().min(1, { message: "Please fill in your address" }),
  phone: z.string().trim().min(1, { message: "Please fill in your address" }),
});

const shippingSchema = z.string().min(1, { message: "Please select a delivery method" });

const paymentSchema = z.enum(["cod", "card", "jazzcash", "stripe"], {
  errorMap: () => ({ message: "Please select a payment method" }),
});

const savedAddresses = [
  {
    id: 1,
    name: "Iris Watson",
    street: "606-3727 Ullamcorper. Street",
    city: "Roseville NH 11523",
    phone: "(786) 713-8616",
  },
];

const shippingMethods = [
  { id: "pickup", label: "Pickup at store", price: "FREE" },
  { id: "standard", label: "Standard Delivery", price: "$5" },
  { id: "express", label: "Express Delivery", price: "$15" },
];

const paymentMethods = [
  { id: "cod", label: "Cash on Delivery" },
  { id: "card", label: "Credit / Debit Card", link: "checkout/payment" },
  { id: "jazzcash", label: "JazzCash" },
];

function SectionLabel({ text }) {
  return (
    <p className="font-[Tenor_Sans] font-normal text-[#888888] text-[14px] md:text-[16px] lg:text-[18px] xl:text-[20px] 2xl:text-[22px] 3xl:text-[24px] tracking-[3px] uppercase mb-3 md:mb-4">
      {text}
    </p>
  );
}

function Card({ children, className = "" }) {
  return (
    <div
      className={`bg-[#F7F7F7] rounded-xl px-4 py-4 md:px-5 md:py-5 ${className}`}
    >
      {children}
    </div>
  );
}

export default function CheckoutAddressPage({
  ShippingMethods = true,
  PaymentMethods = true,
  CardContent = false,
}) {
  const dispatch = useDispatch();
  const router = useRouter();

  const { items: cartItems } = useSelector((state) => state.cart);
  const { form, paymentCards } = useSelector((state) => state.paymentMethod);

  const {
    selectedAddress,
    showAddForm,
    selectedShipping,
    shippingOpen,
    selectedPayment,
    paymentOpen,
    newAddress,
    addresses,
    editingId,
    editForm,
    cart,
    promoApplied,
  } = useSelector((state) => state.checkoutAddress);

  const [addressError, setAddressError] = useState("");
  const [shippingError, setShippingError] = useState("");
  const [paymentError, setPaymentError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderKey, setOrderKey] = useState(0);
  const [jazzCashOpen, setJazzCashOpen] = useState(false);
  const [modalState, setModalState] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
    detail: "",
    paymentId: "",
    idLabel: "Payment ID",
  });

  useEffect(() => {
    if (cartItems && cartItems.length > 0 && cart.length === 0) {
      dispatch(setCart(cartItems));
    }
  }, [cartItems, cart.length, dispatch]);

  const activeCart = cart && cart.length > 0 ? cart : cartItems || [];

  const selectedShippingData = shippingMethods.find(
    (m) => m.id === selectedShipping,
  );
  const selectedPaymentData = paymentMethods.find(
    (m) => m.id === selectedPayment,
  );

  // Clear errors when fixed
  useEffect(() => {
    if (addressError) {
      const addr = addresses.find((a) => a.id === selectedAddress);
      if (addressSchema.safeParse(addr).success) {
        setAddressError("");
      }
    }
  }, [selectedAddress, addresses, addressError]);

  useEffect(() => {
    if (shippingError && selectedShipping) {
      setShippingError("");
    }
  }, [selectedShipping, shippingError]);

  useEffect(() => {
    if (paymentError && selectedPayment) {
      setPaymentError("");
    }
  }, [selectedPayment, paymentError]);

  const handleAddAddress = () => {
    if (!newAddress.street) return;
    const newId = addresses.length + 1;
    const fullName =
      `${newAddress.firstName || ""} ${newAddress.lastName || ""}`.trim();

    dispatch(
      setAddresses([
        ...addresses,
        {
          id: newId,
          name: fullName || "New Address",
          street: newAddress.street,
          city: newAddress.city,
          phone: newAddress.phone,
        },
      ]),
    );

    dispatch(setSelectedAddress(newId));
    dispatch(setShowAddForm(false));
    setAddressError("");
    dispatch(
      setNewAddress({
        firstName: "",
        lastName: "",
        street: "",
        city: "",
        phone: "",
      }),
    );
  };

  const handleEdit = (addr) => {
    const parts = addr.name.split(" ");
    dispatch(setEditingId(addr.id));
    dispatch(
      setEditForm({
        firstName: parts[0] || "",
        lastName: parts.slice(1).join(" ") || "",
        street: addr.street,
        city: addr.city,
        phone: addr.phone,
      }),
    );
  };

  const handleSaveEdit = (id) => {
    if (!editForm.firstName || !editForm.lastName || !editForm.street) return;

    const fullName = `${editForm.firstName} ${editForm.lastName}`.trim();

    dispatch(
      setAddresses(
        addresses.map((a) =>
          a.id === id
            ? {
                ...a,
                name: fullName,
                street: editForm.street,
                city: editForm.city,
                phone: editForm.phone,
              }
            : a,
        ),
      ),
    );

    dispatch(setEditingId(null));
    setAddressError("");
  };

  const updateQty = (id, delta) => {
    const updated = activeCart.map((item) =>
      String(item.id) === String(id) || String(item.product_id) === String(id)
        ? {
            ...item,
            qty: Math.max(1, item.qty + delta),
          }
        : item,
    );
    dispatch(setCart(updated));
    dispatch(setItems(updated));
  };

  const removeItem = (id) => {
    const updated = activeCart.filter((i) => String(i.id) !== String(id));
    dispatch(setCart(updated));
    dispatch(setItems(updated));
  };

  const subtotal = activeCart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1),
    0,
  );
  const discount = promoApplied ? subtotal * 0.1 : 0;
  const delivery =
    selectedShipping === "express" ? 15 : selectedShipping === "standard" ? 5 : 0;
  const total = subtotal - discount + delivery;

  const handleProceedToOrder = () => {
    const currentAddr = addresses.find((a) => a.id === selectedAddress);
    const addrRes = addressSchema.safeParse(currentAddr);
    const shipRes = shippingSchema.safeParse(selectedShipping);

    let hasErr = false;
    if (!addrRes.success) {
      setAddressError("Please fill in your address");
      hasErr = true;
    } else {
      setAddressError("");
    }

    if (!shipRes.success) {
      setShippingError("Please select a delivery method");
      hasErr = true;
    } else {
      setShippingError("");
    }

    if (hasErr) return;
    router.push("/checkout/placeorder");
  };

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;

    const payRes = paymentSchema.safeParse(selectedPayment);
    if (!payRes.success) {
      setPaymentError("Please select a payment method");
      return;
    }
    setPaymentError("");

    // Reset stale rating/review state from previous orders
    dispatch(resetRating());
    // Bump orderKey so modals remount fresh
    const newKey = Date.now();
    setOrderKey(newKey);
    // Clear any persisted lastOrder so old data doesn't bleed through
    dispatch(setLastOrder(null));

    const pm =
      selectedPayment === "card"
        ? "card"
        : selectedPayment === "jazzcash"
          ? "jazzcash"
          : "cashondelivery";

    // JazzCash: open the two-step modal — do NOT set isSubmitting yet
    if (pm === "jazzcash") {
      setJazzCashOpen(true);
      return;
    }

    setIsSubmitting(true);

    // Card: simulated processing
    if (pm === "card") {
      const enteredCard = form?.number || "";
      const savedCard = paymentCards && paymentCards.length > 0 ? paymentCards[paymentCards.length - 1]?.number : "";
      const cardDigits = (enteredCard || savedCard || "").replace(/\D/g, "");

      // Stripe test decline card is 4000 0000 0000 0002 or any test number ending with 0002
      const isDeclined = cardDigits.endsWith("0002") || cardDigits === "4000000000000002";

      // Simulated network processing delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (isDeclined) {
        setIsSubmitting(false);
        setModalState({
          isOpen: true,
          type: "failed",
          title: "Payment Failed",
          message: "Your card was declined.",
          detail: "Please check your card details or try a different payment method.",
        });
        return;
      }
    }

    await finishPlaceOrder(pm);
  };

  // Shared order-save logic used by card, COD, and JazzCash success callback
  const finishPlaceOrder = async (pm) => {
    let res = null;
    try {
      res = await placeOrder(pm, activeCart);
    } catch (err) {
      setIsSubmitting(false);
      setModalState({
        isOpen: true,
        type: "failed",
        title: pm === "cashondelivery" ? "Order Failed" : "Payment Failed",
        message: pm === "cashondelivery" ? "Failed to place your order." : "Failed to process payment.",
        detail: err?.response?.data?.message || err?.message || "Please check your connection and try again.",
      });
      return;
    }

    setIsSubmitting(false);

    const date = new Date();
    const dateStr =
      date.getFullYear().toString() +
      String(date.getMonth() + 1).padStart(2, "0") +
      String(date.getDate()).padStart(2, "0");
    const fallbackId = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = res?.orderNumber || `VLV-${dateStr}-${fallbackId}`;
    const status = pm === "cashondelivery" || pm === "cod" ? "pending" : "processing";

    const savedOrder = {
      id: res?.orderId || fallbackId,
      order_number: orderNumber,
      items: activeCart,
      total: total,
      total_price: subtotal,
      final_total: total,
      payment_method: pm,
      status: status,
      created_at: date.toISOString(),
    };

    dispatch(setLastOrder(savedOrder));
    try {
      localStorage.setItem("velvra_last_order", JSON.stringify(savedOrder));
      const existingOrders = JSON.parse(localStorage.getItem("velvra_orders") || "[]");
      localStorage.setItem("velvra_orders", JSON.stringify([savedOrder, ...existingOrders]));
    } catch {}

    // Show appropriate success modal (cart is NOT cleared until modal is closed)
    if (pm === "cashondelivery") {
      setModalState({
        isOpen: true,
        type: "success",
        title: "Order Placed Successfully",
        message: "Your order has been placed successfully",
        idLabel: "Order ID",
        paymentId: orderNumber,
      });
    } else {
      setModalState({
        isOpen: true,
        type: "success",
        title: "Payment Success",
        message: "Your payment was success",
        idLabel: "Payment ID",
        paymentId: orderNumber,
      });
    }
  };

  // JazzCash callbacks
  const handleJazzCashSuccess = async () => {
    setJazzCashOpen(false);
    setIsSubmitting(true);
    await finishPlaceOrder("jazzcash");
  };

  const handleJazzCashFailure = (reason) => {
    setJazzCashOpen(false);
    setIsSubmitting(false);
    setModalState({
      isOpen: true,
      type: "failed",
      title: "Payment Failed",
      message: "JazzCash payment was unsuccessful.",
      detail: reason || "Please check your mobile number and OTP and try again.",
    });
  };

  const handleJazzCashCancel = () => {
    setJazzCashOpen(false);
    setIsSubmitting(false);
  };

  const handleSuccessClose = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
    dispatch(resetRating());
    // Clear cart ONLY after success modal closes
    dispatch(clearCart());
    dispatch(setCart([]));
    router.push("/order-success");
  };

  const handleTryAgain = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
    dispatch(resetRating());
    // Stays on payment step, cart is preserved
  };

  const handleBackToCart = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
    router.push("/checkout");
  };

  return (
    <div
      className={`${activeCart.length === 0 ? "h-screen" : "min-h-screen"} flex flex-col font-[Tenor_Sans] font-normal pt-4 md:pt-5 lg:pt-6 xl:pt-7 2xl:pt-8 3xl:pt-10`}
    >
      {/* Scrollable Content */}
      <div className="flex flex-col px-2.5 md:px-4 lg:px-5">
        {/* Heading */}
        <SectionHeading title={CardContent ? "place order" : "checkout"} />

        {activeCart.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-[#888888]">
            <p className="text-[16px] md:text-[18px] uppercase tracking-[2px]">
              Your cart is empty
            </p>
          </div>
        )}

        {/* SHIPPING ADDRESS */}
        {activeCart.length > 0 && (
          <div>
            <ShippingAddress
              addresses={addresses}
              setAddresses={setAddresses}
              selectedAddress={selectedAddress}
              setSelectedAddress={(id) => {
                dispatch(setSelectedAddress(id));
                setAddressError("");
              }}
              editingId={editingId}
              setEditingId={setEditingId}
              editForm={editForm}
              setEditForm={setEditForm}
              handleSaveEdit={handleSaveEdit}
              handleEdit={handleEdit}
              showAddForm={showAddForm}
              setShowAddForm={setShowAddForm}
              newAddress={newAddress}
              setNewAddress={setNewAddress}
              handleAddAddress={handleAddAddress}
              SectionLabel={SectionLabel}
              Card={Card}
            />
            {addressError && (
              <p className="text-red-500 text-[12px] md:text-[14px] -mt-4 mb-5 tracking-wide font-normal">
                {addressError}
              </p>
            )}
          </div>
        )}

        {/* SHIPPING METHOD */}
        {ShippingMethods && (
          <div>
            <ShippingMethod
              shippingOpen={shippingOpen}
              setShippingOpen={setShippingOpen}
              selectedShipping={selectedShipping}
              setSelectedShipping={(id) => {
                dispatch(setSelectedShipping(id));
                setShippingError("");
              }}
              selectedShippingData={selectedShippingData}
              shippingMethods={shippingMethods}
              SectionLabel={SectionLabel}
              Card={Card}
            />
            {shippingError && (
              <p className="text-red-500 text-[12px] md:text-[14px] -mt-4 mb-5 tracking-wide font-normal">
                {shippingError}
              </p>
            )}
          </div>
        )}

        {/* PAYMENT METHOD */}
        {activeCart.length > 0 && PaymentMethods && (
          <div>
            <PaymentMethod
              paymentOpen={paymentOpen}
              setPaymentOpen={setPaymentOpen}
              selectedPayment={selectedPayment}
              setSelectedPayment={(id) => {
                dispatch(setSelectedPayment(id));
                setPaymentError("");
              }}
              selectedPaymentData={selectedPaymentData}
              paymentMethods={paymentMethods}
              SectionLabel={SectionLabel}
              Card={Card}
            />
            {paymentError && (
              <p className="text-red-500 text-[12px] md:text-[14px] -mt-4 mb-5 tracking-wide font-normal">
                {paymentError}
              </p>
            )}
          </div>
        )}
      </div>

      {CardContent && (
        <CartContent
          isEmpty={activeCart.length === 0}
          items={activeCart}
          removeItem={removeItem}
          updateQty={updateQty}
          emptyText="Your order is empty."
          className="overflow-none"
        />
      )}

      {/* BOTTOM ACTION */}
      <CartFooter
        isEmpty={activeCart.length === 0}
        subtotal={total}
        setIsCartOpen={null}
        subtotalText={"Total"}
        emptyTextbtn={"Continue Shopping"}
        notemptyTextbtn={
          isSubmitting
            ? selectedPayment === "cod"
              ? "Placing Order..."
              : "Processing Payment..."
            : CardContent
              ? "Place Order"
              : "Proceed to Order"
        }
        shippingText={false}
        className={`relative pt-0 bg-white ${isSubmitting ? "pointer-events-none opacity-60" : ""}`}
        link={null}
        onAction={
          isSubmitting
            ? () => {}
            : CardContent
              ? handlePlaceOrder
              : handleProceedToOrder
        }
      />

      {/* JAZZCASH MODAL */}
      <JazzCashModal
        isOpen={jazzCashOpen}
        onSuccess={handleJazzCashSuccess}
        onFailure={handleJazzCashFailure}
        onCancel={handleJazzCashCancel}
      />

      {/* SUCCESS MODAL (Online or COD) */}
      {modalState.isOpen && modalState.type === "success" && (
        <PaymentSuccessModal
          key={orderKey}
          isOpen={modalState.isOpen}
          onClose={handleSuccessClose}
          paymentId={modalState.paymentId}
          title={modalState.title}
          message={modalState.message}
          idLabel={modalState.idLabel}
        />
      )}

      {/* FAILED MODAL */}
      {modalState.isOpen && modalState.type === "failed" && (
        <PaymentFailedModal
          key={orderKey}
          isOpen={modalState.isOpen}
          onClose={handleTryAgain}
          onTryAgain={handleTryAgain}
          onBackToCart={handleBackToCart}
          title={modalState.title}
          message={modalState.message}
          detail={modalState.detail}
        />
      )}
    </div>
  );
}
