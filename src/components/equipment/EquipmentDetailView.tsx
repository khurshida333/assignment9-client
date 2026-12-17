// client/src/components/equipment/EquipmentDetailView.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { Heart, MapPin, Maximize2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { BookingModal } from "./BookingModal";
import type { EquipmentItem } from "@/types/equipment";

export function EquipmentDetailView({ equipment }: { equipment: EquipmentItem }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [savingFav, setSavingFav] = useState(false);
  const [fitMode, setFitMode] = useState<"contain" | "cover">("contain");

  async function handleAddFavorite() {
    setSavingFav(true);
    try {
      await apiFetch("/favorites", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ equipmentId: equipment._id }),
      });
      toast.success("Added to your favorites!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add favorite");
    } finally {
      setSavingFav(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <div className="group flex h-[380px] sm:h-[450px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100/90 p-5 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
          <div className="relative min-h-0 flex-1 w-full">
            <Image
              src={equipment.image}
              alt={equipment.name}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={
                fitMode === "contain"
                  ? "object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                  : "object-cover rounded-xl transition-transform duration-300 group-hover:scale-[1.02]"
              }
              priority
            />
          </div>

          <div className="mt-4 flex shrink-0 items-center justify-between gap-2 pt-1">
            <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-slate-600 shadow-xs backdrop-blur-xs dark:bg-slate-800/90 dark:text-slate-300">
              {equipment.brand} · {equipment.condition}
            </span>

            <button
              type="button"
              onClick={() =>
                setFitMode((prev) => (prev === "contain" ? "cover" : "contain"))
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-xs backdrop-blur-xs hover:bg-white dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <Maximize2 className="h-3 w-3" />
              {fitMode === "contain" ? "Full Frame" : "Fill Frame"}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
              {equipment.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5" /> {equipment.location}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {equipment.name}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {equipment.description}
          </p>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              ${equipment.rentalPrice}
            </span>
            <span className="text-sm text-slate-500">/ {equipment.rentalType}</span>
            <span className="ml-auto text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              {equipment.availableQuantity} available
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 p-4 text-sm dark:border-slate-800">
            <div><span className="text-slate-500">Brand:</span> <strong>{equipment.brand}</strong></div>
            <div><span className="text-slate-500">Model:</span> <strong>{equipment.model}</strong></div>
            <div><span className="text-slate-500">Condition:</span> <strong>{equipment.condition}</strong></div>
            <div><span className="text-slate-500">Owner:</span> <strong>{equipment.ownerName}</strong></div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-amber-500" /> Rental Terms &amp; Conditions
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {equipment.terms}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              disabled={equipment.availableQuantity <= 0}
              onClick={() => setModalOpen(true)}
              className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 transition cursor-pointer"
            >
              Book Now
            </button>

            <button
              type="button"
              disabled={savingFav}
              onClick={handleAddFavorite}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <Heart className="h-4 w-4" />
              {savingFav ? "Saving..." : "Add to Favorites"}
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <BookingModal equipment={equipment} onClose={() => setModalOpen(false)} />
      )}
    </div>
  );
}