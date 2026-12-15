// client/src/components/equipment/BookingModal.tsx
"use client";

import { useMemo, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import type { EquipmentItem } from "@/types/equipment";

interface BookingModalProps {
  equipment: EquipmentItem;
  onClose: () => void;
}

function estimateUnits(startStr: string, endStr: string, rentalType: EquipmentItem["rentalType"]): number {
  if (!startStr || !endStr) return 1;
  const start = new Date(startStr);
  const end = new Date(endStr);
  const diffDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  if (rentalType === "Weekly") return Math.max(1, Math.ceil(diffDays / 7));
  if (rentalType === "Monthly") return Math.max(1, Math.ceil(diffDays / 30));
  return diffDays;
}

export function BookingModal({ equipment, onClose }: BookingModalProps) {
  const [startDate, setStartDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState<string>(() =>
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [quantity, setQuantity] = useState(1);
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const estimatedTotal = useMemo(() => {
    const units = estimateUnits(startDate, endDate, equipment.rentalType);
    const safeQty = Math.min(Math.max(1, quantity), Math.max(1, equipment.availableQuantity));
    return (equipment.rentalPrice * units * safeQty).toFixed(2);
  }, [endDate, equipment.availableQuantity, equipment.rentalPrice, equipment.rentalType, quantity, startDate]);

  async function handleConfirmBooking(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const data = await apiFetch<{ checkoutUrl?: string; message?: string }>(
        "/bookings/checkout-session",
        {
          method: "POST",
          auth: true,
          body: JSON.stringify({
            equipmentId: equipment._id,
            startDate,
            endDate,
            quantity,
            contactNumber,
            deliveryAddress,
            notes,
          }),
        }
      );

      if (!data.checkoutUrl) {
        throw new Error(data.message || "Could not start Stripe Checkout");
      }

      toast.success("Redirecting to Stripe Checkout...");
      window.location.href = data.checkoutUrl;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Book Equipment
            </h2>
            <p className="text-xs text-slate-500">{equipment.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleConfirmBooking} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Rental Start Date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Rental End Date
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Required Quantity (Max: {equipment.availableQuantity})
            </label>
            <input
              type="number"
              min={1}
              max={Math.max(1, equipment.availableQuantity)}
              required
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 1)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Contact Number
            </label>
            <input
              type="tel"
              required
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="+880 1XXX-XXXXXX"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Delivery Address
            </label>
            <input
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Street, city, or job-site address"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Additional Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Access instructions, site timing, etc."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Estimated Total (verified on server)
            </span>
            <span className="text-lg font-extrabold text-slate-900 dark:text-white">
              ${estimatedTotal}
            </span>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || equipment.availableQuantity <= 0}
              className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? "Processing..." : "Confirm & Pay with Stripe"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}