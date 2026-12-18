//client/src/app/(private)/dashboard/become-owner/page.tsx
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import type { RoleRequestItem } from "@/types/role-request";

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  needs_info: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  approved: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  rejected: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
};

export default function BecomeOwnerPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [request, setRequest] = useState<RoleRequestItem | null>(null);

  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [equipmentTypes, setEquipmentTypes] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    let active = true;

    async function loadInitialRequest() {
      setLoading(true);
      try {
        const res = await apiFetch<{ data: RoleRequestItem | null }>(
          "/role-requests/me",
          { auth: true }
        );
        if (!active) return;

        const latest = res.data ?? null;
        setRequest(latest);

        if (latest) {
          setBusinessName(latest.businessName);
          setPhone(latest.phone);
          setAddress(latest.address);
          setEquipmentTypes(latest.equipmentTypes);
          setNotes(latest.notes ?? "");
        }
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to load role request status"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadInitialRequest();

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        businessName: businessName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        equipmentTypes: equipmentTypes.trim(),
        notes: notes.trim(),
      };

      if (request && request.status === "needs_info") {
        const res = await apiFetch<{ data: RoleRequestItem; message?: string }>(
          `/role-requests/me/${request._id}`,
          {
            method: "PATCH",
            auth: true,
            body: JSON.stringify(payload),
          }
        );
        setRequest(res.data);
        toast.success(res.message || "Request updated and resubmitted for review.");
      } else {
        const res = await apiFetch<{ data: RoleRequestItem; message?: string }>(
          "/role-requests",
          {
            method: "POST",
            auth: true,
            body: JSON.stringify(payload),
          }
        );
        setRequest(res.data);
        toast.success(res.message || "Role switch request submitted.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit role request"
      );
    } finally {
      setSubmitting(false);
    }
  }

  const canShowForm =
    !request || request.status === "needs_info" || request.status === "rejected";

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Become an Owner
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Submit your business and equipment details so an Admin can verify and upgrade your account to{" "}
          <span className="font-semibold text-amber-600 dark:text-amber-400">
            Owner
          </span>
          .
        </p>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-950" />
      ) : (
        <>
          {request && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Latest Request Status
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-semibold uppercase ${
                    STATUS_BADGE[request.status] ??
                    "bg-slate-200 text-slate-700"
                  }`}
                >
                  {request.status.replace("_", " ")}
                </span>
              </div>

              {request.adminNote && (
                <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                  <strong>Admin Note:</strong> {request.adminNote}
                </p>
              )}

              {request.status === "approved" && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      router.refresh();
                      router.push("/dashboard");
                    }}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition cursor-pointer"
                  >
                    Refresh &amp; Open Owner Dashboard
                  </button>
                </div>
              )}
            </div>
          )}

          {canShowForm && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Business / Fleet Name
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. GearGrid Rentals BD"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Business / Pickup Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, city, district"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Equipment Types You Plan to Rent Out
                </label>
                <input
                  type="text"
                  required
                  value={equipmentTypes}
                  onChange={(e) => setEquipmentTypes(e.target.value)}
                  placeholder="e.g. Cinema cameras, mini excavators, generators"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Additional Notes / Verification Details
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share experience, availability, or any info requested by Admin..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-amber-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-60 transition cursor-pointer"
              >
                {submitting
                  ? "Submitting..."
                  : request?.status === "needs_info"
                  ? "Resubmit Updated Request"
                  : "Submit Owner Request"}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
