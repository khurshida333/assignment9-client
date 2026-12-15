"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import type { EquipmentItem } from "@/types/equipment";

export default function AdminEquipmentPage() {
  const [items, setItems] = useState<EquipmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadEquipment() {
      try {
        const res = await apiFetch<{ data?: EquipmentItem[] }>(
          "/dashboard/admin/equipment",
          { auth: true }
        );
        if (!cancelled) {
          setItems(res.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load equipment listings"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadEquipment();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleApproval(id: string, status: "approved" | "rejected") {
    setBusyId(id);
    try {
      const res = await apiFetch<{ data?: EquipmentItem; message?: string }>(
        `/dashboard/admin/equipment/${id}/approval`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ status }),
        }
      );

      setItems((prev) =>
        prev.map((row) =>
          row._id === id ? res.data ?? { ...row, status } : row
        )
      );
      toast.success(res.message || `Equipment marked as ${status}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update approval status"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      await apiFetch(`/equipment/${id}`, {
        method: "DELETE",
        auth: true,
      });
      setItems((prev) => prev.filter((row) => row._id !== id));
      toast.success("Equipment listing deleted");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete equipment"
      );
    } finally {
      setBusyId(null);
    }
  }

  function statusBadge(status: EquipmentItem["status"]) {
    if (status === "approved") {
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400";
    }
    if (status === "rejected") {
      return "bg-rose-500/15 text-rose-700 dark:text-rose-400";
    }
    return "bg-amber-500/15 text-amber-700 dark:text-amber-400";
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            All Equipment
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review pending submissions, approve or reject listings, or remove equipment.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {items.length} Listings
        </span>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading equipment...</p>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-800">
          No equipment listings found.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-3 pr-4">Equipment</th>
                <th className="py-3 pr-4">Owner</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => (
                <tr key={item._id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={56}
                        height={44}
                        className="h-11 w-14 rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
                      />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.category} · {item.location}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {item.ownerName}
                    </p>
                    <p className="text-xs text-slate-500">{item.ownerEmail}</p>
                  </td>
                  <td className="py-3 pr-4 font-bold text-slate-900 dark:text-white">
                    ${item.rentalPrice} / {item.rentalType}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${statusBadge(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === item._id}
                        onClick={() => void handleApproval(item._id, "approved")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item._id}
                        onClick={() => void handleApproval(item._id, "rejected")}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-60 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                      <Link
                        href={`/equipment/${item._id}`}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        disabled={busyId === item._id}
                        onClick={() => void handleDelete(item._id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-60 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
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