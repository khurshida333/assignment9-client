// client/src/app/(private)/dashboard/layout.tsx
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { requireSession } from "@/lib/session";
import { Navbar } from "@/components/layout/Navbar";

type DashboardNavItem = {
  href: string;
  label: string;
  iconKey: string;
};

function DashboardSidebarNav({ items }: { items: DashboardNavItem[] }) {
  return (
    <nav aria-label="Dashboard navigation" className="mt-3 space-y-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

async function DashboardShell({ children }: { children: ReactNode }) {
  const { session, role } = await requireSession();
  const normalizedRole = (role || "customer").toLowerCase();

  const allLinks: Array<DashboardNavItem & { roles: string[] }> = [
    {
      href: "/dashboard",
      label: "Overview",
      iconKey: "overview",
      roles: ["customer", "owner", "admin"],
    },
    // Customer links
    {
      href: "/dashboard/customer/rentals",
      label: "My Rentals",
      iconKey: "rentals",
      roles: ["customer", "admin"],
    },
    {
      href: "/dashboard/customer/favorites",
      label: "Favorites",
      iconKey: "favorites",
      roles: ["customer", "admin"],
    },
    // Owner links
    {
      href: "/dashboard/owner/add-equipment",
      label: "Add Equipment",
      iconKey: "addEquipment",
      roles: ["owner", "admin"],
    },
    {
      href: "/dashboard/owner/my-equipment",
      label: "My Equipment",
      iconKey: "myEquipment",
      roles: ["owner", "admin"],
    },
    {
      href: "/dashboard/owner/rentals",
      label: "My Equipment Rental",
      iconKey: "rentals",
      roles: ["owner", "admin"],
    },
    // Admin links
    {
      href: "/dashboard/admin/users",
      label: "All Users",
      iconKey: "users",
      roles: ["admin"],
    },
    {
      href: "/dashboard/admin/equipment",
      label: "All Equipment",
      iconKey: "adminEquipment",
      roles: ["admin"],
    },
    {
      href: "/dashboard/admin/rentals",
      label: "All Rentals",
      iconKey: "rentals",
      roles: ["admin"],
    },
    // Shared Profile
    {
      href: "/dashboard/profile",
      label: "Profile",
      iconKey: "profile",
      roles: ["customer", "owner", "admin"],
    },
  ];

  const visibleLinks: DashboardNavItem[] = allLinks
    .filter((item) => item.roles.includes(normalizedRole))
    .map(({ href, label, iconKey }) => ({ href, label, iconKey }));

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
      <aside className="lg:col-span-3">
        <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
              {session.user.name || "User"}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {session.user.email}
            </p>
            <span className="mt-2 inline-block rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold uppercase text-amber-700 dark:text-amber-400">
              {normalizedRole}
            </span>
          </div>

          <DashboardSidebarNav items={visibleLinks} />
        </div>
      </aside>

      <main className="lg:col-span-9">{children}</main>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500 sm:px-6 lg:px-8">
            Loading dashboard...
          </div>
        }
      >
        <DashboardShell>{children}</DashboardShell>
      </Suspense>
    </div>
  );
}