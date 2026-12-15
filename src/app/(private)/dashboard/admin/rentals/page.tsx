// client/src/app/(private)/dashboard/admin/rentals/page.tsx
"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";

type BookingStatusOption = "pending" | "confirmed" | "completed" | "cancelled";

interface AdminRentalRow {
  _id: string;
  renterName: string;
  renterEmail: string;
  ownerName: string;
  ownerEmail: string;
  equipmentName: string;
  startDate: string;
  endDate: string;
  quantity: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: BookingStatusOption;
}

export default function AdminRentalsPage() {
  const [rows, setRows] = useState<AdminRentalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadRentals() {
    setLoading(true);
    try {
      const res = await apiFetch<{ data?: AdminRentalRow[] }>(
        "/dashboard/admin/rentals",
        { auth: true }
      );
      setRows(res.data ?? []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load rentals"
      );
    } finally {
      setLoading(false);
    }
  }

 useEffect(() => {
    let cancelled = false;

    async function loadRentals() {
      try {
        const res = await apiFetch<{ data?: AdminRentalRow[] }>(
          "/dashboard/admin/rentals",
          { auth: true }
        );
        if (!cancelled) {
          setRows(res.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load rentals"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadRentals();

    return () => {
      cancelled = true;
    };
  }, []);
  async function handleStatusChange(
    bookingId: string,
    bookingStatus: BookingStatusOption
  ) {
    setUpdatingId(bookingId);
    try {
      const res = await apiFetch<{ message?: string }>(
        `/dashboard/admin/rentals/${bookingId}/status`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ bookingStatus }),
        }
      );

      setRows((prev) =>
        prev.map((row) =>
          row._id === bookingId ? { ...row, bookingStatus } : row
        )
      );
      toast.success(res.message || `Booking status updated to ${bookingStatus}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update booking status"
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            All Rentals
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Monitor customer bookings, Stripe payment statuses, and lifecycle states.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {rows.length} Bookings
        </span>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading rentals...</p>
      ) : rows.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-800">
          No rentals recorded yet.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Owner</th>
                <th className="py-3 pr-4">Equipment</th>
                <th className="py-3 pr-4">Period</th>
                <th className="py-3 pr-4">Total</th>
                <th className="py-3 pr-4">Payment</th>
                <th className="py-3">Booking Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((row) => (
                <tr key={row._id}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {row.renterName}
                    </p>
                    <p className="text-xs text-slate-500">{row.renterEmail}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {row.ownerName}
                    </p>
                    <p className="text-xs text-slate-500">{row.ownerEmail}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {row.equipmentName}
                    </p>
                    <p className="text-xs text-slate-500">Qty: {row.quantity}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-700 dark:text-slate-300">
                    {new Date(row.startDate).toLocaleDateString()} –{" "}
                    {new Date(row.endDate).toLocaleDateString()}
                  </td>
                  <td className="py-3 pr-4 font-bold text-slate-900 dark:text-white">
                    ${row.totalAmount.toFixed(2)}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                        row.paymentStatus === "paid"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      {row.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3">
                    <select
                      aria-label={`Booking status for ${row.equipmentName}`}
                      disabled={updatingId === row._id}
                      value={row.bookingStatus}
                      onChange={(e) =>
                        void handleStatusChange(
                          row._id,
                          e.target.value as BookingStatusOption
                        )
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-amber-500 focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      <option value="pending">pending</option>
                      <option value="confirmed">confirmed</option>
                      <option value="completed">completed</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}