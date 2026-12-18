//client/src/app/(private)/dashboard/admin/role-requests/page.tsx
"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import type { RoleRequestItem, RoleRequestStatus } from "@/types/role-request";

const FILTERS: Array<{ label: string; value: "" | RoleRequestStatus }> = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Needs Info", value: "needs_info" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

export default function AdminRoleRequestsPage() {
  const [requests, setRequests] = useState<RoleRequestItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<"" | RoleRequestStatus>("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  const fetchRequests = useCallback(async (filter: "" | RoleRequestStatus) => {
    const qs = filter ? `?status=${encodeURIComponent(filter)}` : "";
    const res = await apiFetch<{ data: RoleRequestItem[] }>(
      `/role-requests${qs}`,
      { auth: true }
    );
    return res.data ?? [];
  }, []);

  useEffect(() => {
    let active = true;

    async function run() {
      setLoading(true);
      try {
        const items = await fetchRequests(statusFilter);
        if (active) {
          setRequests(items);
        }
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load role requests"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void run();

    return () => {
      active = false;
    };
  }, [fetchRequests, statusFilter]);

  async function handleReview(
    id: string,
    action: "approve" | "request_info" | "reject"
  ) {
    const adminNote = (notesById[id] ?? "").trim();
    if (action === "request_info" && !adminNote) {
      toast.error("Enter an admin note before requesting more information.");
      return;
    }

    setBusyId(id);
    try {
      const res = await apiFetch<{ message?: string }>(
        `/role-requests/${id}/review`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ action, adminNote }),
        }
      );
      toast.success(res.message || "Role request updated.");
      const updated = await fetchRequests(statusFilter);
      setRequests(updated);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to review role request"
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Role Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review customer requests to become Owners. Approving automatically upgrades their role.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => setStatusFilter(f.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === f.value
                  ? "bg-amber-500 text-slate-950"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-950" />
      ) : requests.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-800">
          No role requests found for this filter.
        </p>
      ) : (
        <div className="space-y-4">
          {requests.map((reqItem) => (
            <div
              key={reqItem._id}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {reqItem.userName}{" "}
                    <span className="font-normal text-slate-500">
                      ({reqItem.userEmail})
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    <strong>Business:</strong> {reqItem.businessName} ·{" "}
                    <strong>Phone:</strong> {reqItem.phone} ·{" "}
                    <strong>Address:</strong> {reqItem.address}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    <strong>Equipment:</strong> {reqItem.equipmentTypes}
                  </p>
                  {reqItem.notes && (
                    <p className="mt-1 text-xs text-slate-500">
                      Notes: {reqItem.notes}
                    </p>
                  )}
                </div>

                <span className="rounded-full bg-amber-500/15 px-3 py-0.5 text-xs font-semibold uppercase text-amber-700 dark:text-amber-400">
                  {reqItem.status.replace("_", " ")}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={notesById[reqItem._id] ?? reqItem.adminNote ?? ""}
                  onChange={(e) =>
                    setNotesById((prev) => ({
                      ...prev,
                      [reqItem._id]: e.target.value,
                    }))
                  }
                  placeholder="Optional note (required for Request Info)..."
                  className="min-w-60 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />

                <button
                  type="button"
                  disabled={busyId === reqItem._id}
                  onClick={() => void handleReview(reqItem._id, "approve")}
                  className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 cursor-pointer"
                >
                  Approve
                </button>

                <button
                  type="button"
                  disabled={busyId === reqItem._id}
                  onClick={() => void handleReview(reqItem._id, "request_info")}
                  className="rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-60 cursor-pointer"
                >
                  Request Info
                </button>

                <button
                  type="button"
                  disabled={busyId === reqItem._id}
                  onClick={() => void handleReview(reqItem._id, "reject")}
                  className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-60 cursor-pointer"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
