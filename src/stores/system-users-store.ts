"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_SYSTEM_PASSWORD } from "@/lib/auth/demo-credentials";
import { createSeedData, type Employee, type SystemUser } from "@/lib/mock/seed";

function seedUsers(): SystemUser[] {
  return createSeedData().systemUsers.map((row) => ({ ...row }));
}

type EmployeeLink = Pick<Employee, "id" | "name" | "orgUnitId" | "department">;

function linkEmployee(record: SystemUser, employees: EmployeeLink[]): SystemUser {
  const next = { ...record };
  const employeeName = next.employeeName?.trim();
  if (employeeName) {
    const emp = employees.find((item) => item.name === employeeName);
    if (emp) {
      next.employeeId = emp.id;
      next.employeeName = emp.name;
      next.orgUnitId = emp.orgUnitId;
      next.orgUnitName = emp.department;
      if (!next.name.trim()) next.name = emp.name;
    }
    return next;
  }
  delete next.employeeId;
  delete next.employeeName;
  delete next.orgUnitId;
  delete next.orgUnitName;
  return next;
}

function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

type SystemUsersState = {
  users: SystemUser[];
  replaceUsers: (users: SystemUser[]) => void;
  createUser: (body: Record<string, unknown>, employees: EmployeeLink[]) => SystemUser | { error: string };
  updateUser: (
    id: string,
    body: Record<string, unknown>,
    employees: EmployeeLink[],
  ) => SystemUser | { error: string };
  deleteUser: (id: string) => void;
  resetPrototype: () => void;
};

export const useSystemUsersStore = create<SystemUsersState>()(
  persist(
    (set, get) => ({
      users: seedUsers(),
      replaceUsers: (users) => set({ users }),
      resetPrototype: () => set({ users: seedUsers() }),
      createUser: (body, employees) => {
        const username = normalizeUsername(String(body.username ?? ""));
        if (!username) return { error: "Username is required" };
        const list = get().users;
        if (list.some((row) => row.username.toLowerCase() === username)) {
          return { error: "Username already exists" };
        }
        const id = String(body.id ?? `su${Date.now()}`);
        let record: SystemUser = {
          id,
          username,
          name: String(body.name ?? username).trim() || username,
          email: String(body.email ?? "").trim() || `${username}@balitex.local`,
          role: (body.role as SystemUser["role"]) ?? "hr",
          accountStatus: (body.accountStatus as SystemUser["accountStatus"]) ?? "active",
          password: String(body.password ?? "").trim() || DEMO_SYSTEM_PASSWORD,
          employeeName: body.employeeName ? String(body.employeeName) : undefined,
          lastLoginAt: body.lastLoginAt ? String(body.lastLoginAt) : undefined,
        };
        record = linkEmployee(record, employees);
        set({ users: [record, ...list] });
        return record;
      },
      updateUser: (id, body, employees) => {
        const list = get().users;
        const idx = list.findIndex((row) => row.id === id);
        if (idx === -1) return { error: "Không tìm thấy bản ghi" };
        const prev = list[idx];
        const username = normalizeUsername(String(body.username ?? prev.username));
        if (!username) return { error: "Username is required" };
        if (list.some((row, rowIdx) => rowIdx !== idx && row.username.toLowerCase() === username)) {
          return { error: "Username already exists" };
        }
        let record: SystemUser = {
          ...prev,
          ...body,
          id: prev.id,
          username,
          password: String(body.password ?? "").trim() || prev.password || DEMO_SYSTEM_PASSWORD,
        } as SystemUser;
        record = linkEmployee(record, employees);
        const users = [...list];
        users[idx] = record;
        set({ users });
        return record;
      },
      deleteUser: (id) => {
        set({ users: get().users.filter((row) => row.id !== id) });
      },
    }),
    {
      name: "balitex-system-users-prototype",
      partialize: (state) => ({ users: state.users }),
    },
  ),
);