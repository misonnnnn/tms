"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearAuth, getStoredUser } from "@/lib/auth";
import { logout as logoutRequest } from "@/lib/api";
import type { User } from "@/lib/types";

export default function AppHeader() {
  const router = useRouter();
  const user = getStoredUser<User>();

  async function handleLogout() {
    await logoutRequest();
    clearAuth();
    router.replace("/login");
  }

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm font-semibold text-zinc-900">
            Task Management System
          </Link>
          <Link href="/settings" className="text-sm text-zinc-600 hover:text-zinc-900">
            Settings
          </Link>
          {user?.role === "admin" ? (
            <Link href="/admin/users" className="text-sm text-zinc-600 hover:text-zinc-900">
              Users
            </Link>
          ) : null}
        </div>

        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <span className="text-zinc-600">
              {user.name} ({user.role})
            </span>
          ) : null}
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-zinc-300 px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
