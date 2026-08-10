"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import AppHeader from "@/components/AppHeader";
import RequireAuth from "@/components/RequireAuth";
import { updatePassword, updateProfile } from "@/lib/api";
import { getStoredUser, setStoredUser } from "@/lib/auth";
import type { User, ValidationErrors } from "@/lib/types";

export default function SettingsPage() {
  const storedUser = getStoredUser<User>();

  const [name, setName] = useState(storedUser?.name ?? "");
  const [email, setEmail] = useState(storedUser?.email ?? "");
  const [profileErrors, setProfileErrors] = useState<ValidationErrors>({});
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<ValidationErrors>({});
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    const user = getStoredUser<User>();
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, []);

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingProfile(true);
    setProfileErrors({});
    setProfileMessage("");
    setProfileError("");

    const result = await updateProfile({ name, email });

    setSavingProfile(false);

    if (!result.ok) {
      setProfileErrors(result.errors ?? {});
      setProfileError(result.message);
      return;
    }

    setStoredUser(result.data);
    setProfileMessage("Profile updated successfully.");
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingPassword(true);
    setPasswordErrors({});
    setPasswordMessage("");
    setPasswordError("");

    const result = await updatePassword({
      current_password: currentPassword,
      password,
      password_confirmation: passwordConfirmation,
    });

    setSavingPassword(false);

    if (!result.ok) {
      setPasswordErrors(result.errors ?? {});
      setPasswordError(result.message);
      return;
    }

    setCurrentPassword("");
    setPassword("");
    setPasswordConfirmation("");
    setPasswordMessage(result.data.message);
  }

  return (
    <RequireAuth>
      <AppHeader />
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <Link href="/" className="text-sm text-zinc-600 underline">
          Back to projects
        </Link>

        <h1 className="mt-4 text-2xl font-semibold text-zinc-900">Settings</h1>
        <p className="mt-1 mb-8 text-sm text-zinc-600">
          Update your profile details and password.
        </p>

        <section className="mb-10">
          <h2 className="mb-4 text-lg font-medium text-zinc-900">Profile</h2>

          {profileMessage ? (
            <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
              {profileMessage}
            </p>
          ) : null}

          {profileError ? (
            <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {profileError}
            </p>
          ) : null}

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium text-zinc-700">
                Name
              </label>
              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500"
                required
              />
              {profileErrors.name?.[0] ? (
                <p className="mt-1 text-sm text-red-600">{profileErrors.name[0]}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-zinc-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500"
                required
              />
              {profileErrors.email?.[0] ? (
                <p className="mt-1 text-sm text-red-600">{profileErrors.email[0]}</p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-medium text-zinc-900">Change Password</h2>

          {passwordMessage ? (
            <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
              {passwordMessage}
            </p>
          ) : null}

          {passwordError ? (
            <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {passwordError}
            </p>
          ) : null}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="current_password"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Current Password
              </label>
              <input
                id="current_password"
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500"
                required
              />
              {passwordErrors.current_password?.[0] ? (
                <p className="mt-1 text-sm text-red-600">
                  {passwordErrors.current_password[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-zinc-700">
                New Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500"
                required
              />
              {passwordErrors.password?.[0] ? (
                <p className="mt-1 text-sm text-red-600">{passwordErrors.password[0]}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="password_confirmation"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Confirm New Password
              </label>
              <input
                id="password_confirmation"
                type="password"
                value={passwordConfirmation}
                onChange={(event) => setPasswordConfirmation(event.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60"
            >
              {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>
      </main>
    </RequireAuth>
  );
}
