"use client";

import { useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { getStoredUser } from "@/lib/auth";
import type { User } from "@/lib/types";
import RequireAuth from "./RequireAuth";

type RequireAdminProps = {
  children: ReactNode;
};

export default function RequireAdmin({ children }: RequireAdminProps) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const user = getStoredUser<User>();

    if (!user || user.role !== "admin") {
      router.replace("/");
      return;
    }

    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <RequireAuth>
        <main className="mx-auto w-full max-w-5xl px-4 py-10">
          <p className="text-sm text-zinc-600">Checking admin access...</p>
        </main>
      </RequireAuth>
    );
  }

  return <RequireAuth>{children}</RequireAuth>;
}
