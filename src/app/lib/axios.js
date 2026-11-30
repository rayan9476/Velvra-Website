import axios from "axios";
import { store } from "@/app/redux/store";
import { clearUser } from "@/app/redux/features/authSlice";

const rawBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
const baseURL = typeof rawBaseUrl === "string" ? rawBaseUrl.trim() : rawBaseUrl;

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (typeof window !== "undefined") {
        try {
          store.dispatch(clearUser());
        } catch {
          // ignore if store not initialized yet
        }

        const requestUrl = error.config?.url || "";
        // Do not redirect on failed /api/auth/me session check
        if (!requestUrl.includes("/api/auth/me")) {
          const pathname = window.location.pathname;
          if (pathname.startsWith("/admin")) {
            if (pathname !== "/admin/signin") {
              window.location.href = "/admin/signin";
            }
          } else {
            if (pathname !== "/login" && pathname !== "/signup") {
              const fullPath = pathname + window.location.search;
              window.location.href = `/login?redirect=${encodeURIComponent(fullPath)}`;
            }
          }
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
