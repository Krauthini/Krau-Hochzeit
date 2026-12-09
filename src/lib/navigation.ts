import type { LucideIcon } from "lucide-react";
import {
  Inbox,
  LayoutDashboard,
  ListChecks,
  MessageSquarePlus,
  Images,
  Settings,
  Store,
  Users,
  Wallet,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  mobileLabel?: string;
  icon: LucideIcon;
}

// Shown in the bottom bar on mobile and in the sidebar on desktop.
export const PRIMARY_NAV: NavItem[] = [
  { to: "/", label: "Übersicht", icon: LayoutDashboard },
  { to: "/tasks", label: "Aufgaben", icon: ListChecks },
  { to: "/guests", label: "Gäste", icon: Users },
  { to: "/vendors", label: "Dienstleister", mobileLabel: "Anbieter", icon: Store },
  { to: "/inspiration", label: "Inspiration", icon: Images },
  { to: "/budget", label: "Budget", icon: Wallet },
];

// Desktop sidebar only. On mobile these sit in the header.
export const SECONDARY_NAV: NavItem[] = [
  { to: "/inbox", label: "Eingang", icon: Inbox },
  { to: "/feedback", label: "Ideen & Fehler", icon: MessageSquarePlus },
  { to: "/settings", label: "Einstellungen", icon: Settings },
];
