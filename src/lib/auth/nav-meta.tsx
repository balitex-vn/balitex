import {
  Building2,
  CalendarCheck,
  ClipboardList,
  LayoutDashboard,
  Star,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react";

export const navIcons: Record<string, LucideIcon> = {
  "/dashboard": LayoutDashboard,
  "/hr": Users,
  "/career": ClipboardList,
  "/performance": Star,
  "/attendance": Timer,
  "/leave": CalendarCheck,
  "/org": Building2,
};
