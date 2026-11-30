import { create } from "zustand";
import type { User } from "@/types/v2";
import { authApi } from "@/lib/v2/api";

export interface AuthStoreState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  checkAuth: () => Promise<User | null>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  user: null,
  isLoading: true,
  error: null,

  setUser: (user) => set({ user, isLoading: false, error: null }),

  checkAuth: async () => {
    try {
      set({ isLoading: true, error: null });
      const data = await authApi.me();
      set({ user: data.user, isLoading: false });
      return data.user;
    } catch {
      set({ user: null, isLoading: false });
      return null;
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Continue clearing local state
    } finally {
      set({ user: null, isLoading: false });
    }
  },
}));
