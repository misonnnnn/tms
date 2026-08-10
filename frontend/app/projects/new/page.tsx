"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AppHeader from "@/components/AppHeader";
import ProjectForm from "@/components/ProjectForm";
import RequireAuth from "@/components/RequireAuth";
import { createProject } from "@/lib/api";
import type { ProjectFormData, ValidationErrors } from "@/lib/types";

export default function NewProjectPage() {
  const router = useRouter();
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(data: ProjectFormData) {
    setIsSubmitting(true);
    setErrors({});
    setFormError("");

    const result = await createProject(data);

    setIsSubmitting(false);

    if (!result.ok) {
      setErrors(result.errors ?? {});
      setFormError(result.message);
      return;
    }

    router.push("/");
  }

  return (
    <RequireAuth>
      <AppHeader />
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <Link href="/" className="text-sm text-zinc-600 underline">
          Back to projects
        </Link>

        <h1 className="mt-4 text-2xl font-semibold text-zinc-900">Create Project</h1>
        <p className="mt-1 mb-6 text-sm text-zinc-600">
          Fill in the details below to add a new client project.
        </p>

        {formError ? (
          <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}
          </p>
        ) : null}

        <ProjectForm
          submitLabel="Create Project"
          onSubmit={handleSubmit}
          errors={errors}
          isSubmitting={isSubmitting}
        />
      </main>
    </RequireAuth>
  );
}
