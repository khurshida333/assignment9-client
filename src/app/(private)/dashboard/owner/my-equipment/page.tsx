"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import type { EquipmentItem, RentalType } from "@/types/equipment";

export default function MyEquipmentPage() {
  const [items, setItems] = useState<EquipmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<EquipmentItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Edit modal fields
  const [editName, setEditName] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editRentalType, setEditRentalType] = useState<RentalType>("Daily");
  const [editQuantity, setEditQuantity] = useState("1");
  const [editCondition, setEditCondition] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTerms, setEditTerms] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchEquipment() {
      try {
        const res = await apiFetch<{ data?: EquipmentItem[] }>(
          "/dashboard/owner/equipment",
          { auth: true }
        );
        if (!cancelled) {
          setItems(res.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load your equipment"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchEquipment();

    return () => {
      cancelled = true;
    };
  }, []);

  function openEditModal(item: EquipmentItem) {
    setEditingItem(item);
    setEditName(item.name);
    setEditLocation(item.location);
    setEditPrice(String(item.rentalPrice));
    setEditRentalType(item.rentalType);
    setEditQuantity(String(item.availableQuantity));
    setEditCondition(item.condition);
    setEditDescription(item.description);
    setEditTerms(item.terms);
  }

  async function handleSaveEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingItem) return;

    setSavingEdit(true);
    try {
      const res = await apiFetch<{ data?: EquipmentItem; message?: string }>(
        `/equipment/${editingItem._id}`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({
            name: editName.trim(),
            location: editLocation.trim(),
            rentalPrice: Number(editPrice),
            rentalType: editRentalType,
            availableQuantity: Math.max(0, Number(editQuantity) || 0),
            condition: editCondition.trim(),
            description: editDescription.trim(),
            terms: editTerms.trim(),
          }),
        }
      );

      if (res.data) {
        setItems((prev) =>
          prev.map((row) => (row._id === editingItem._id ? res.data! : row))
        );
      }
      toast.success(
        res.message || "Equipment updated (status set to pending for review)."
      );
      setEditingItem(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update equipment"
      );
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/equipment/${id}`, {
        method: "DELETE",
        auth: true,
      });
      setItems((prev) => prev.filter((row) => row._id !== id));
      toast.success("Equipment deleted successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete equipment"
      );
    }
  }

  function statusBadgeClass(status: EquipmentItem["status"]) {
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
            My Equipment
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage your listed equipment, stock quantities, and approval statuses.
          </p>
        </div>
        <Link
          href="/dashboard/owner/add-equipment"
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition"
        >
          <Plus className="h-4 w-4" /> Add Equipment
        </Link>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading your equipment...</p>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-800">
          You haven&apos;t added any equipment yet. Click &ldquo;Add Equipment&rdquo; to create your first listing.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-3 pr-4">Equipment</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Rate</th>
                <th className="py-3 pr-4">Qty</th>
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
                        <p className="text-xs text-slate-500">{item.location}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">
                    {item.category}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                    ${item.rentalPrice} / {item.rentalType}
                  </td>
                  <td className="py-3 pr-4">{item.availableQuantity}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${statusBadgeClass(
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
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <Link
                        href={`/equipment/${item._id}`}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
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

      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Edit Equipment
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                aria-label="Close edit modal"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Location</label>
                  <input
                    type="text"
                    required
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Condition</label>
                  <input
                    type="text"
                    required
                    value={editCondition}
                    onChange={(e) => setEditCondition(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Price ($)</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Rental Type</label>
                  <select
                    value={editRentalType}
                    onChange={(e) => setEditRentalType(e.target.value as RentalType)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editQuantity}
                    onChange={(e) => setEditQuantity(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Description</label>
                <textarea
                  rows={2}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Rental Terms</label>
                <textarea
                  rows={2}
                  required
                  value={editTerms}
                  onChange={(e) => setEditTerms(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-60 cursor-pointer"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}