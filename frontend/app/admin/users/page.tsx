"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppHeader from "@/components/AppHeader";
import RequireAdmin from "@/components/RequireAdmin";
import { deleteUser, getUsers } from "@/lib/api";
import { getStoredUser } from "@/lib/auth";
import type { User } from "@/lib/types";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const currentUser = getStoredUser<User>();

  async function loadUsers() {
    setLoading(true);
    setError("");

    const result = await getUsers();

    if (!result.ok) {
      setError(result.message);
      setUsers([]);
    } else {
      setUsers(result.data);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleDelete(user: User) {
    if (currentUser?.id === user.id) {
      setError("You cannot delete your own account.");
      return;
    }

    const confirmed = window.confirm(
      `Delete user "${user.name}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(user.id);
    const result = await deleteUser(user.id);
    setDeletingId(null);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setUsers((current) => current.filter((item) => item.id !== user.id));
  }

  return (
    <RequireAdmin>
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900">Users</h1>
            <p className="mt-1 text-sm text-zinc-600">
              Manage admin and project manager accounts.
            </p>
          </div>

          <Link
            href="/admin/users/new"
            className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
          >
            Create User
          </Link>
        </div>

        {error ? (
          <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        {loading ? (
          <p className="text-sm text-zinc-600">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="text-sm text-zinc-600">No users found.</p>
        ) : (
          <div className="overflow-x-auto rounded-md border border-zinc-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-zinc-50 text-zinc-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-zinc-200">
                    <td className="px-4 py-3 font-medium text-zinc-900">{user.name}</td>
                    <td className="px-4 py-3 text-zinc-700">{user.email}</td>
                    <td className="px-4 py-3 uppercase text-zinc-700">{user.role}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/admin/users/${user.id}/edit`}
                          className="text-zinc-900 underline"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(user)}
                          disabled={deletingId === user.id || currentUser?.id === user.id}
                          className="text-red-600 underline disabled:opacity-60"
                        >
                          {deletingId === user.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </RequireAdmin>
  );
}
