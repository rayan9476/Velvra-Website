import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../lib/services";
import {
  setError,
  setLastFetched,
  setLoading,
  setProducts,
} from "../redux/features/ProductsSlice";
import { useEffect } from "react";

export function useProducts() {
  const dispatch = useDispatch();
  const { products, lastFetched, isLoading, error } = useSelector(
    (state) => state.products,
  );

  useEffect(() => {
    const load = async () => {
      try {
        // cache check
        const now = Date.now();

        if (
          products.length > 0 &&
          lastFetched &&
          now - lastFetched < 5 * 60 * 1000
        ) {
          return;
        }

        dispatch(setLoading());
        const data = await fetchProducts();

        const mapped = data.map((p) => ({
          ...p,
          gender:
            p.category === "Women"
              ? "Women"
              : p.category === "Men"
                ? "Men"
                : p.category === "Kids"
                  ? "Kids"
                  : "Women", // default accessories/shoes/beauty to Women
        }));

        dispatch(setProducts(mapped));
        dispatch(setLastFetched(now));
      } catch (err) {
        dispatch(
          setError(
            err.response?.data?.message ||
              err.message ||
              "Something went wrong",
          ),
        );
      }
    };
    load();
  }, []);

  return { products, isLoading, error };
}
