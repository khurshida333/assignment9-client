"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import type { EquipmentItem } from "@/types/equipment";

interface FavoriteEntry {
  _id: string;
  equipmentId: EquipmentItem | null;
  createdAt?: string;
}

function CustomerFavoritesContent() {
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    apiFetch<{ data?: FavoriteEntry[] }>("/favorites", { auth: true })
      .then((res) => {
        if (active) setFavorites(res.data ?? []);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load favorites"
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

  async function handleRemoveFavorite(equipmentId: string) {
    setRemovingId(equipmentId);
    try {
      await apiFetch(`/favorites/${equipmentId}`, {
        method: "DELETE",
        auth: true,
      });
      setFavorites((prev) =>
        prev.filter((entry) => entry.equipmentId?._id !== equipmentId)
      );
      toast.success("Removed from favorites");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to remove favorite"
      );
    } finally {
      setRemovingId(null);
    }
  }

  const validFavorites = favorites.filter(
    (entry): entry is FavoriteEntry & { equipmentId: EquipmentItem } =>
      Boolean(entry.equipmentId)
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Favorite Equipment
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Bookmarked machinery and production gear saved for quick booking.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {validFavorites.length} Saved
        </span>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading favorites...</p>
      ) : validFavorites.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-800">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No favorite equipment saved yet.
          </p>
          <Link
            href="/equipment"
            className="mt-4 inline-block rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition"
          >
            Explore Equipment
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-3 pr-4">Equipment</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Location</th>
                <th className="py-3 pr-4">Rate</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {validFavorites.map((entry) => {
                const eq = entry.equipmentId;
                return (
                  <tr key={entry._id}>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <Image
                          src={eq.image}
                          alt={eq.name}
                          width={56}
                          height={44}
                          className="h-11 w-14 rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
                        />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {eq.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {eq.availableQuantity > 0
                              ? `${eq.availableQuantity} available`
                              : "Out of stock"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">
                      {eq.category}
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">
                      {eq.location}
                    </td>
                    <td className="py-3 pr-4 font-bold text-slate-900 dark:text-white">
                      ${eq.rentalPrice} / {eq.rentalType}
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/equipment/${eq._id}`}
                          className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          View Details
                        </Link>
                        <button
                          type="button"
                          disabled={removingId === eq._id}
                          onClick={() => void handleRemoveFavorite(eq._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-60 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function CustomerFavoritesPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          Loading favorites...
        </div>
      }
    >
      <CustomerFavoritesContent />
    </Suspense>
  );
}