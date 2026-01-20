import { type ComponentType } from "react";
import { LayoutDashboard, Building2, Package, Settings } from "lucide-react";

export interface NavItem {
  title: string;
  url: string;
  icon: ComponentType<{ className?: string }>;
}

export const navItems: NavItem[] = [
  {
    title: "Dashboard",
    url: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "gyms",
    url: "/admin/tenants",
    icon: Building2,
  },
  {
    title: "Planes de Suscripción",
    url: "/admin/saas-plans",
    icon: Package,
  },
  {
    title: "Settings",
    url: "/admin/settings",
    icon: Settings,
  },
];
