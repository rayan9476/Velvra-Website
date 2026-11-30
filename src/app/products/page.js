"use client";
import ShopPage from "../components/Shoppage";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setdefaultCategory,
  setdefaultGender,
  setdefaultSubcategory,
  setSearchQuery,
} from "../redux/features/ProductsSlice";

export default function Products() {
  const searchParams = useSearchParams();

  const dispatch = useDispatch();

  const { defaultGender, defaultCategory, defaultSubcategory } = useSelector(
    (state) => state.products,
  );

  useEffect(() => {
    const gender = searchParams.get("gender");
    const category = searchParams.get("category");
    const subcategory = searchParams.get("subcategory");
    const search = searchParams.get("search");

    if (gender !== null) {
      dispatch(setdefaultGender(gender));
    }
    if (category !== null) {
      dispatch(setdefaultCategory(category));
    }
    if (subcategory !== null) {
      dispatch(setdefaultSubcategory(subcategory));
    }
    if (search !== null) {
      dispatch(setSearchQuery(search));
    }
  }, [searchParams, dispatch]);

  return (
    <>
      <ShopPage
        defaultGender={defaultGender}
        setdefaultGender={setdefaultGender}
        defaultCategory={defaultCategory}
        setdefaultCategory={setdefaultCategory}
        defaultSubcategory={defaultSubcategory}
        setdefaultSubcategory={setdefaultSubcategory}
      />
    </>
  );
}
