"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, ReactNode, useEffect, useState } from "react";
import AppHeader from "@/components/AppHeader";
import RequireAdmin from "@/components/RequireAdmin";
import { getUser, updateUser } from "@/lib/api";
import type { UserRole, ValidationErrors } from "@/lib/types";

export default function EditUserPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [role, setRole] = useState<UserRole | "">("pm");
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadUser() {
      const result = await getUser(params.id);

      if (!result.ok) {
        setFormError(result.message);
        setLoading(false);
        return;
      }

      setName(result.data.name);
      setEmail(result.data.email);
      setRole(result.data.role);
      setLoading(false);
    }

    loadUser();
  }, [params.id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrors({});
    setFormError("");

    const payload: {
      name: string;
      email: string;
      role: UserRole | "";
      password?: string;
      password_confirmation?: string;
    } = {
      name,
      email,
      role,
    };

    if (password) {
      payload.password = password;
      payload.password_confirmation = passwordConfirmation;
    }

    const result = await updateUser(params.id, payload);

    setIsSubmitting(false);

    if (!result.ok) {
      setErrors(result.errors ?? {});
      setFormError(result.message);
      return;
    }

    router.push("/admin/users");
  }

  return (
    <RequireAdmin>
      <AppHeader />
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <Link href="/admin/users" className="text-sm text-zinc-600 underline">
          Back to users
        </Link>

        <h1 className="mt-4 mb-6 text-2xl font-semibold text-zinc-900">Edit User</h1>

        {formError ? (
          <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}
          </p>
        ) : null}

        {loading ? (
          <p className="text-sm text-zinc-600">Loading user...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Name" error={errors.name?.[0]}>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
                required
              />
            </Field>

            <Field label="Email" error={errors.email?.[0]}>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass}
                required
              />
            </Field>

            <Field label="Role" error={errors.role?.[0]}>
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as UserRole | "")}
                className={inputClass}
                required
              >
                <option value="pm">PM</option>
                <option value="admin">Admin</option>
              </select>
            </Field>

            <Field label="New Password (optional)" error={errors.password?.[0]}>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Confirm New Password">
              <input
                type="password"
                value={passwordConfirmation}
                onChange={(event) => setPasswordConfirmation(event.target.value)}
                className={inputClass}
              />
            </Field>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
      </main>
    </RequireAdmin>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-zinc-700">{label}</label>
      {children}
      {error ? <p className="mt-1 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

const inputClass =
  "w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500";
