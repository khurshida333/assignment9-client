// client/src/components/dashboard/DashboardSidebarNav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  FolderKanban,
  Heart,
  PackagePlus,
  Shield,
  UserCircle,
  Users,
} from "lucide-react";

const ICON_MAP = {
  overview: BarChart3,
  rentals: ClipboardList,
  favorites: Heart,
  addEquipment: PackagePlus,
  myEquipment: FolderKanban,
  users: Users,
  adminEquipment: Shield,
  profile: UserCircle,
} as const;

export type SidebarIconKey = keyof typeof ICON_MAP;

export interface DashboardNavItem {
  href: string;
  label: string;
  iconKey: SidebarIconKey;
}

export function DashboardSidebarNav({ items }: { items: DashboardNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="mt-3 space-y-1">
      {items.map((item) => {
        const Icon = ICON_MAP[item.iconKey];
        const isActive =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950"
                : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <Icon
              className={`h-4 w-4 ${
                isActive ? "text-amber-400 dark:text-slate-950" : "text-amber-500"
              }`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}