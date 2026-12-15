// client/src/app/(private)/dashboard/owner/rentals/page.tsx
"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";

interface OwnerRentalRow {
  _id: string;
  renterName: string;
  renterEmail: string;
  contactNumber?: string;
  deliveryAddress?: string;
  equipmentName: string;
  startDate: string;
  endDate: string;
  quantity: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
}

export default function OwnerRentalsPage() {
  const [rows, setRows] = useState<OwnerRentalRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    apiFetch<{ data?: OwnerRentalRow[] }>("/dashboard/owner/rentals", {
      auth: true,
    })
      .then((res) => {
        if (active) setRows(res.data ?? []);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load equipment rentals"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
        My Equipment Rentals
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Bookings and Stripe payment statuses across your equipment listings.
      </p>

      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading rental orders...</p>
      ) : rows.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-800">
          No rentals booked for your equipment yet.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Equipment</th>
                <th className="py-3 pr-4">Rental Period</th>
                <th className="py-3 pr-4">Qty</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Payment</th>
                <th className="py-3">Booking</th>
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
                    {row.contactNumber && (
                      <p className="text-xs text-slate-500">{row.contactNumber}</p>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {row.equipmentName}
                    </p>
                    {row.deliveryAddress && (
                      <p className="text-xs text-slate-500">{row.deliveryAddress}</p>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-700 dark:text-slate-300">
                    {new Date(row.startDate).toLocaleDateString()} –{" "}
                    {new Date(row.endDate).toLocaleDateString()}
                  </td>
                  <td className="py-3 pr-4">{row.quantity}</td>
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
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {row.bookingStatus}
                    </span>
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