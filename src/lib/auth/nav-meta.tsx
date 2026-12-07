import {
  BarChart3,
  Box,
  Building2,
  CalendarCheck,
  ClipboardList,
  Coins,
  Factory,
  Inbox,
  ShieldCheck,
  Star,
  Timer,
  Users,
  UserCog,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { NavBlockId } from "./navigation";

export const navIcons: Record<string, LucideIcon> = {
  "/dashboard": Inbox,
  "/hr": Users,
  "/career": ClipboardList,
  "/performance": Star,
  "/attendance": Timer,
  "/leave": CalendarCheck,
  "/payroll": Wallet,
  "/catalog": Building2,
  "/org": Building2,
  "/users": UserCog,
};

export const blockIcons: Record<NavBlockId, LucideIcon> = {
  today: Inbox,
  people: Users,
  production: Factory,
  stock: Box,
  finance: Coins,
  reports: BarChart3,
  system: ShieldCheck,
};
