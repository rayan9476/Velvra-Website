import { useDispatch, useSelector } from "react-redux";
import {
  setCollections,
  setError,
  setLoading,
} from "../redux/features/CollectionsSlice";
import { fetchCollections } from "../lib/services";
import { useEffect } from "react";

export function useCollections() {
  const dispatch = useDispatch();
  const { collections, loading, error } = useSelector(
    (state) => state.collections,
  );

  useEffect(() => {
    const load = async () => {
      try {
        dispatch(setLoading());
        const data = await fetchCollections();

        // Map DB data to your collections format
        const mapped = data.map((c) => ({
          id: c.id,
          number: c.number,
          title: c.title,
          image: c.image,
          accent: c.accent,
          accentNumber: c.accent_number,
        }));

        dispatch(setCollections(mapped));

        console.log("kkk", mapped);
      } catch (err) {
        dispatch(setError("Error loading collections:", err));
      }
    };
    load();
  }, []);

  return { collections, loading, error };
}
