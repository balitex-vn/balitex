"use client";

import { create } from "zustand";
import type { Me } from "@/types/auth";

type AuthState = {
  user: Me | null;
  authReady: boolean;
  setUser: (user: Me | null) => void;
  setAuthReady: (ready: boolean) => void;
};

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  authReady: false,
  setUser: (user) => set({ user }),
  setAuthReady: (authReady) => set({ authReady }),
}));