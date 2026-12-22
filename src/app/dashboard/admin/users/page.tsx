"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Shield,
  Ban,
  CheckCircle2,
  AlertCircle,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  apiFetchWithFallback,
  isApiRouteNotFoundError,
} from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

type UserRole = "buyer" | "seller" | "admin";
type RoleFilter = "all" | UserRole;

interface AdminUserRecord {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  isBlocked?: boolean;
  blocked?: boolean;
  status?: "active" | "blocked";
  createdAt?: string;
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const getUserId = (u: AdminUserRecord) => u._id || u.id || "";
  const isUserBlocked = (u: AdminUserRecord) =>
    Boolean(u.isBlocked ?? u.blocked ?? u.status === "blocked");

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());

      const qs = params.toString();
      const withQuery = (path: string) => (qs ? `${path}?${qs}` : path);

      const res = await apiFetchWithFallback<
        AdminUserRecord[] | { users?: AdminUserRecord[]; items?: AdminUserRecord[] }
      >(
        [
          withQuery("/api/admin/users"),
          withQuery("/api/users/admin/all"),
          withQuery("/api/users"),
        ],
        {},
        isApiRouteNotFoundError
      );

      const payload = res.data;
      if (Array.isArray(payload)) {
        setUsers(payload);
      } else if (payload && Array.isArray(payload.users)) {
        setUsers(payload.users);
      } else if (payload && Array.isArray(payload.items)) {
        setUsers(payload.items);
      } else {
        setUsers([]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load users list."
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadUsers();
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const roleMatch = roleFilter === "all" || u.role === roleFilter;
      if (!roleMatch) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, searchQuery]);

  const handleRoleChange = async (target: AdminUserRecord, nextRole: UserRole) => {
    const id = getUserId(target);
    if (!id || target.role === nextRole) return;

    setBusyUserId(id);
    setFeedback(null);

    try {
      await apiFetchWithFallback(
        [
          `/api/users/admin/${id}/role`,
          `/api/admin/users/${id}/role`,
          `/api/users/${id}/role`,
        ],
        {
          method: "PATCH",
          body: JSON.stringify({ role: nextRole }),
        },
        isApiRouteNotFoundError
      );

      setUsers((prev) =>
        prev.map((u) => (getUserId(u) === id ? { ...u, role: nextRole } : u))
      );
      setFeedback({
        type: "success",
        message: `Updated ${target.email} role to ${nextRole}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not update user role.",
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleBlock = async (target: AdminUserRecord) => {
    const id = getUserId(target);
    if (!id) return;

    const currentlyBlocked = isUserBlocked(target);
    const nextBlocked = !currentlyBlocked;

    setBusyUserId(id);
    setFeedback(null);

    try {
      await apiFetchWithFallback(
        [
          `/api/users/admin/${id}/block`,
          `/api/admin/users/${id}/block`,
          `/api/users/${id}/block`,
        ],
        {
          method: "PATCH",
          body: JSON.stringify({ isBlocked: nextBlocked }),
        },
        isApiRouteNotFoundError
      );
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not update block status.",
      });
      setBusyUserId(null);
      return;
    }

    setUsers((prev) =>
      prev.map((u) =>
        getUserId(u) === id
          ? {
              ...u,
              isBlocked: nextBlocked,
              blocked: nextBlocked,
              status: nextBlocked ? "blocked" : "active",
            }
          : u
      )
    );
    setFeedback({
      type: "success",
      message: `${target.email} has been ${nextBlocked ? "blocked" : "unblocked"}.`,
    });
    setBusyUserId(null);
  };

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case "admin":
        return "danger" as const;
      case "seller":
        return "warning" as const;
      default:
        return "default" as const;
    }
  };

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="User Management"
      subtitle="Search accounts, change roles, and block or restore marketplace access."
    >
      {/* Search & Filter Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadUsers();
            }}
            className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or email..."
              className="w-52 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
            />
          </form>

          <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            {(["all", "buyer", "seller", "admin"] as RoleFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRoleFilter(tab)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  roleFilter === tab
                    ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-950 dark:text-zinc-50"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadUsers()}
          disabled={loading}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {feedback && (
        <div
          className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {error && (
        <Card className="mb-5 flex items-center gap-2.5 border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-16 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <Card className="p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <Users className="h-5 w-5" />
          </div>
          <p className="mt-3 text-base font-semibold text-zinc-950 dark:text-zinc-50">
            No matching users found
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Adjust your search term or role filter.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden dark:border-zinc-800 dark:bg-zinc-950">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredUsers.map((u) => {
                  const id = getUserId(u);
                  const blocked = isUserBlocked(u);
                  const isSelf =
                    Boolean(currentUser?.email) &&
                    currentUser?.email?.toLowerCase() === u.email.toLowerCase();
                  const isBusy = busyUserId === id;

                  return (
                    <tr
                      key={id || u.email}
                      className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-zinc-950 dark:text-zinc-50">
                          {u.name}
                          {isSelf && (
                            <span className="ml-2 text-xs text-zinc-400">
                              (you)
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">
                          {u.email}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getRoleBadgeVariant(u.role)}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={blocked ? "danger" : "success"}>
                          {blocked ? "blocked" : "active"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <div className="flex items-center gap-1.5">
                            <Shield className="h-3.5 w-3.5 text-zinc-400" />
                            <select
                              aria-label={`Change role for ${u.email}`}
                              value={u.role}
                              disabled={isBusy || isSelf}
                              onChange={(e) =>
                                void handleRoleChange(
                                  u,
                                  e.target.value as UserRole
                                )
                              }
                              className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-medium text-zinc-800 focus:border-[#4F46E5] focus:outline-none disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                            >
                              <option value="buyer">buyer</option>
                              <option value="seller">seller</option>
                              <option value="admin">admin</option>
                            </select>
                          </div>

                          <button
                            type="button"
                            disabled={isBusy || isSelf}
                            onClick={() => void handleToggleBlock(u)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                              blocked
                                ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
                                : "border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                            }`}
                          >
                            <Ban className="h-3 w-3" />
                            {blocked ? "Unblock" : "Block"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </DashboardShell>
  );
}