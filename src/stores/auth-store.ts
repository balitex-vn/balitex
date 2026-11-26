"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "@/lib/schemas/common";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  employeeId?: string;
  orgUnitId?: string;
  orgUnitName?: string;
};

type AuthState = {
  user: AuthUser | null;
  hasHydrated: boolean;
  setUser: (user: AuthUser | null) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hasHydrated: false,
      setUser: (user) => set({ user }),
    }),
    {
      name: "balitex-hr-auth",
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => () => {
        queueMicrotask(() => {
          useAuthStore.setState({ hasHydrated: true });
        });
      },
    },
  ),
);