"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";

interface CustomerBookingRow {
  _id: string;
  equipmentId?: string;
  equipmentName: string;
  ownerName?: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  quantity: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
}

export default function CustomerRentalsPage() {
  const [rentals, setRentals] = useState<CustomerBookingRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    apiFetch<{
      data?: CustomerBookingRow[];
      pagination?: { total?: number; totalPages?: number };
    }>(`/dashboard/customer/rentals?page=${page}&limit=8`, { auth: true })
      .then((res) => {
        if (!active) return;
        setRentals(res.data ?? []);
        setTotalPages(res.pagination?.totalPages ?? 1);
        setTotalCount(res.pagination?.total ?? (res.data?.length ?? 0));
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load your rentals"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page]);

  function handlePageChange(nextPage: number) {
    setLoading(true);
    setPage(nextPage);
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            My Rentals
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            View your rental schedule, Stripe payment receipts, and booking status.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {totalCount} {totalCount === 1 ? "Rental" : "Rentals"}
        </span>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading your rentals...</p>
      ) : rentals.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-800">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            You don&apos;t have any rentals yet.
          </p>
          <Link
            href="/equipment"
            className="mt-4 inline-block rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition"
          >
            Browse Equipment
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-3 pr-4">Equipment</th>
                  <th className="py-3 pr-4">Rental Period</th>
                  <th className="py-3 pr-4">Booked Date</th>
                  <th className="py-3 pr-4">Qty</th>
                  <th className="py-3 pr-4">Total Amount</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rentals.map((row) => (
                  <tr key={row._id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {row.equipmentName}
                      </p>
                      {row.ownerName && (
                        <p className="text-xs text-slate-500">
                          Owner: {row.ownerName}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-700 dark:text-slate-300">
                      {new Date(row.startDate).toLocaleDateString()} –{" "}
                      {new Date(row.endDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500">
                      {new Date(row.createdAt).toLocaleDateString()}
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

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => handlePageChange(Math.max(1, page - 1))}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Previous
              </button>
              <span className="px-2 text-xs text-slate-600 dark:text-slate-400">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}