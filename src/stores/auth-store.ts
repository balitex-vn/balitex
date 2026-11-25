"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "@/lib/schemas/common";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

type AuthState = {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  setRole: (role: Role) => void;
};

export const demoUsers: AuthUser[] = [
  { id: "1", name: "Nguyễn Văn A", email: "bgd@balitex.local", role: "director" },
  { id: "2", name: "Trần Kế Hoạch", email: "kh@balitex.local", role: "planning" },
  { id: "3", name: "Lê Mua Hàng", email: "mh@balitex.local", role: "procurement" },
  { id: "4", name: "Phạm Thủ Kho", email: "kho@balitex.local", role: "warehouse" },
  { id: "5", name: "Hoàng HCNS", email: "hcns@balitex.local", role: "hr" },
  { id: "6", name: "Võ Trưởng Chuyền", email: "chuyen@balitex.local", role: "line_leader" },
  { id: "7", name: "Đỗ QC", email: "qc@balitex.local", role: "qc" },
  { id: "8", name: "Bùi Kế Toán", email: "kt@balitex.local", role: "accounting" },
];

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      setRole: (role) =>
        set((state) =>
          state.user ? { user: { ...state.user, role } } : state,
        ),
    }),
    { name: "balitex-auth" },
  ),
);