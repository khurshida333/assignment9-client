//client/src/app/(private)/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, CalendarCheck2, Heart, UserCircle } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";

interface MonthlyPoint {
  month: string;
  bookings: number;
  revenue: number;
}

interface AnalyticsPayload {
  totalUsers?: number;
  totalEquipment?: number;
  totalListedEquipment?: number;
  approvedEquipment?: number;
  totalBookings?: number;
  pendingApprovals?: number;
  completedRentals: number;
  totalRevenue?: number;
  totalEarnings?: number;
  monthlySeries: MonthlyPoint[];
}

export default function DashboardOverviewPage() {
  const [role, setRole] = useState<"customer" | "owner" | "admin">("customer");
  const [stats, setStats] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const tokenRes = await fetch("/api/auth/token", { cache: "no-store" });
        if (!tokenRes.ok) {
          throw new Error("Unable to resolve user session");
        }
        const tokenData = (await tokenRes.json()) as { role?: string };
        const currentRole =
          (tokenData.role?.toLowerCase() as "customer" | "owner" | "admin") ||
          "customer";

        if (!active) return;
        setRole(currentRole);

        if (currentRole === "admin") {
          const res = await apiFetch<{ data: AnalyticsPayload }>(
            "/dashboard/admin/analytics",
            { auth: true }
          );
          if (active) setStats(res.data);
        } else if (currentRole === "owner") {
          const res = await apiFetch<{ data: AnalyticsPayload }>(
            "/dashboard/owner/analytics",
            { auth: true }
          );
          if (active) setStats(res.data);
        }
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load dashboard overview"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const kpiCards =
    role === "admin" && stats
      ? [
          { label: "Total Users", value: stats.totalUsers ?? 0 },
          { label: "Total Equipment", value: stats.totalEquipment ?? 0 },
          { label: "Total Bookings", value: stats.totalBookings ?? 0 },
          { label: "Pending Approvals", value: stats.pendingApprovals ?? 0 },
          { label: "Completed Rentals", value: stats.completedRentals },
          {
            label: "Total Revenue",
            value: `$${(stats.totalRevenue ?? 0).toFixed(2)}`,
          },
        ]
      : role === "owner" && stats
      ? [
          { label: "Listed Equipment", value: stats.totalListedEquipment ?? 0 },
          { label: "Approved Listings", value: stats.approvedEquipment ?? 0 },
          { label: "Total Bookings", value: stats.totalBookings ?? 0 },
          { label: "Completed Rentals", value: stats.completedRentals },
          {
            label: "Total Earnings",
            value: `$${(stats.totalEarnings ?? 0).toFixed(2)}`,
          },
        ]
      : [];

  const maxRevenue = Math.max(
    1,
    ...(stats?.monthlySeries ?? []).map((point) => point.revenue)
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {role === "customer"
            ? "Manage your active rentals, saved equipment favorites, and profile details."
            : "Live operational metrics and revenue trends synced from your GearGrid records."}
        </p>

        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950"
              />
            ))}
          </div>
        ) : role === "customer" ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Link
              href="/dashboard/customer/rentals"
              className="group rounded-xl border border-slate-200 bg-slate-50 p-5 hover:border-amber-500 dark:border-slate-800 dark:bg-slate-950 transition"
            >
              <CalendarCheck2 className="h-6 w-6 text-amber-500" />
              <h2 className="mt-3 font-bold text-slate-900 dark:text-white">
                My Rentals
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Track booking dates, payment receipts, and rental status.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                Open Rentals <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/dashboard/customer/favorites"
              className="group rounded-xl border border-slate-200 bg-slate-50 p-5 hover:border-amber-500 dark:border-slate-800 dark:bg-slate-950 transition"
            >
              <Heart className="h-6 w-6 text-amber-500" />
              <h2 className="mt-3 font-bold text-slate-900 dark:text-white">
                Saved Favorites
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Revisit bookmarked machinery and book in one click.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                View Favorites <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/dashboard/profile"
              className="group rounded-xl border border-slate-200 bg-slate-50 p-5 hover:border-amber-500 dark:border-slate-800 dark:bg-slate-950 transition"
            >
              <UserCircle className="h-6 w-6 text-amber-500" />
              <h2 className="mt-3 font-bold text-slate-900 dark:text-white">
                My Profile
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Update your display name, avatar, phone, and delivery address.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                Edit Profile <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/dashboard/become-owner"
              className="group rounded-xl border border-amber-500/40 bg-amber-500/5 p-5 hover:border-amber-500 dark:bg-amber-500/10 transition"
            >
              <Briefcase className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              <h2 className="mt-3 font-bold text-slate-900 dark:text-white">
                Become an Owner
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Submit verification details to request Owner role approval from an Admin.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                Request Role Switch <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kpiCards.map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {card.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {!loading && (role === "admin" || role === "owner") && stats && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Monthly {role === "admin" ? "Platform Revenue" : "Rental Earnings"}
              </h2>
              <p className="text-xs text-slate-500">
                Paid bookings grouped over recent months
              </p>
            </div>
          </div>

          {stats.monthlySeries.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800">
              No monthly booking records yet. Completed Stripe checkouts will populate this chart automatically.
            </p>
          ) : (
            <div className="mt-6 flex h-56 items-end gap-4 border-b border-slate-200 pb-3 dark:border-slate-800">
              {stats.monthlySeries.map((point) => {
                const heightPct = Math.max(
                  12,
                  Math.round((point.revenue / maxRevenue) * 100)
                );
                return (
                  <div
                    key={point.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      ${point.revenue.toFixed(2)}
                    </span>
                    <div className="flex h-32 w-full max-w-14 items-end">
                      <div
                        style={{ height: `${heightPct}%` }}
                        title={`${point.month}: $${point.revenue.toFixed(2)} (${point.bookings} bookings)`}
                        className="w-full rounded-t-lg bg-amber-500 transition-all hover:bg-amber-400"
                      />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {point.month}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {point.bookings} {point.bookings === 1 ? "booking" : "bookings"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
