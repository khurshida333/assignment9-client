"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";

type RoleOption = "customer" | "owner" | "admin";

interface AdminUserRow {
  _id: string;
  id?: string;
  name?: string;
  email: string;
  role?: string;
  image?: string;
  createdAt?: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      try {
        const res = await apiFetch<{ data?: AdminUserRow[] }>(
          "/dashboard/admin/users",
          { auth: true }
        );
        if (!cancelled) {
          setUsers(res.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load users"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRoleChange(user: AdminUserRow, nextRole: RoleOption) {
    const targetId = user.id || user._id;
    setUpdatingId(user._id);

    try {
      const res = await apiFetch<{ message?: string }>(
        `/dashboard/admin/users/${targetId}/role`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ role: nextRole }),
        }
      );

      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, role: nextRole } : u))
      );
      toast.success(
        res.message || `Updated ${user.email} role to ${nextRole}`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update user role"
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
            All Users
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage platform accounts and assign customer, owner, or admin roles.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {users.length} {users.length === 1 ? "User" : "Users"}
        </span>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading users...</p>
      ) : users.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-800">
          No users found.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-3 pr-4">User</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Current Role</th>
                <th className="py-3 pr-4">Joined</th>
                <th className="py-3">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((user) => {
                const normalized = (
                  (user.role || "customer").toLowerCase() as RoleOption
                );
                return (
                  <tr key={user._id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                      {user.name || "Unnamed User"}
                    </td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">
                      {user.email}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="inline-block rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold uppercase text-amber-700 dark:text-amber-400">
                        {normalized}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="py-3">
                      <select
                        aria-label={`Change role for ${user.email}`}
                        disabled={updatingId === user._id}
                        value={normalized}
                        onChange={(e) =>
                          void handleRoleChange(
                            user,
                            e.target.value as RoleOption
                          )
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-amber-500 focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      >
                        <option value="customer">customer</option>
                        <option value="owner">owner</option>
                        <option value="admin">admin</option>
                      </select>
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