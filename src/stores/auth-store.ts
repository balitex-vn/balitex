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
  setRole: (role: Role) => void;
};

export const demoUsers: AuthUser[] = [
  { id: "1", name: "Nguyễn Văn An", email: "bgd@balitex.local", role: "director" },
  {
    id: "2",
    name: "Hoàng Thu Hà",
    email: "hcns@balitex.local",
    role: "hr",
    employeeId: "e2",
    orgUnitId: "ou-office",
    orgUnitName: "Văn phòng",
  },
  {
    id: "3",
    name: "Võ Minh Tuấn",
    email: "ql@balitex.local",
    role: "manager",
    employeeId: "e4",
    orgUnitId: "ou-l1",
    orgUnitName: "Chuyền may 01",
  },
  {
    id: "4",
    name: "Nguyễn Thị Lan",
    email: "nv@balitex.local",
    role: "employee",
    employeeId: "e1",
    orgUnitId: "ou-l1",
    orgUnitName: "Chuyền may 01",
  },
];

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hasHydrated: false,
      setUser: (user) => set({ user }),
      setRole: (role) =>
        set((state) => {
          if (!state.user) return state;
          const match = demoUsers.find((u) => u.role === role);
          return { user: match ? { ...match } : { ...state.user, role } };
        }),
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
