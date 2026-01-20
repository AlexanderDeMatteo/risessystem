import { type ComponentType } from "react";
import { LayoutDashboard, Users, QrCode, Ticket, DollarSign, Settings } from "lucide-react";

export interface NavItem {
  title: string;
  url: string;
  icon: ComponentType<{ className?: string }>;
}

export const gymNavItems: NavItem[] = [
  {
    title: "Dashboard",
    url: "/gym/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Miembros",
    url: "/gym/members",
    icon: Users,
  },
  {
    title: "Control de Acceso",
    url: "/gym/access",
    icon: QrCode,
  },
  {
    title: "Planes",
    url: "/gym/plans",
    icon: Ticket,
  },
  {
    title: "Caja",
    url: "/gym/finance",
    icon: DollarSign,
  },
  {
    title: "Configuración",
    url: "/gym/settings",
    icon: Settings,
  },
];
