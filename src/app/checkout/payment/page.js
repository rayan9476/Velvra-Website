"use client";
import { useEffect, useState } from "react";
import PaymentCardSwiper from "@/app/components/PaymentCardSwiper";
import PaymentForm from "@/app/components/PaymentForm";
import AddButton from "@/app/components/AddButton";
import SectionHeading from "@/app/components/SectionHeading";
import { useDispatch, useSelector } from "react-redux";
import {
  addPaymentCard,
  setErrors,
  setForm,
} from "@/app/redux/features/PaymentMethodSlice";
import { useRouter } from "next/navigation";

export default function PaymentMethodPage() {
  const dispatch = useDispatch();

  const router = useRouter();

  const { paymentCards, isLoading, error, form, errors } = useSelector(
    (state) => state.paymentMethod,
  );

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = true;
    if (form.number.replace(/\s/g, "").length < 15) errs.number = true;
    if (!form.expMonth || form.expMonth > 12) errs.expMonth = true;
    if (!form.expDate) errs.expDate = true;
    if (!form.cvv) errs.cvv = true;
    return errs;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      // setErrors(errs);
      dispatch(setErrors(errs));
      return;
    }

    const newCard = {
      id: Date.now(),
      name: form.name,
      number: form.number,
      expiry: `${form.expMonth}/${form.expDate}`,
      type: form.type || "card",
      bg: "from-[#1a1a1a] to-[#2d2d2d]",
    };

    dispatch(addPaymentCard(newCard));

    dispatch(setErrors({}));

    router.push("/checkout/address");

    dispatch(
      setForm({
        name: "",
        number: "",
        expMonth: "",
        expDate: "",
        cvv: "",
        type: "",
      }),
    );
  };

  if (error) return <p>something went wrong</p>;

  return (
    <div className="bg-white min-h-screen flex flex-col font-[Tenor_Sans] font-normal pt-4 md:pt-5 lg:pt-6 xl:pt-7 2xl:pt-8 3xl:pt-10  ">
      <div className="h-full px-4 md:px-10 lg:px-20 xl:px-36 2xl:px-56  pb-36">
        {/* Heading */}

        <SectionHeading title={"Payment method"} />

        {/* Cards Swiper */}
        <PaymentCardSwiper savedCards={paymentCards} />

        {/* Form */}

        <PaymentForm errors={errors} form={form} setForm={setForm} />
      </div>

      {/*  Bottom Button */}

      <div className="relative bottom-0 left-0 right-0 z-50">
        <AddButton onClick={handleSubmit} text={" Add Card"} />
      </div>
    </div>
  );
}
