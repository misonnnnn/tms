"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AppHeader from "@/components/AppHeader";
import ProjectForm from "@/components/ProjectForm";
import RequireAuth from "@/components/RequireAuth";
import { getProject, updateProject } from "@/lib/api";
import type { ProjectFormData, ValidationErrors } from "@/lib/types";

export default function EditProjectPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [initialData, setInitialData] = useState<ProjectFormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadProject() {
      const result = await getProject(params.id);

      if (!result.ok) {
        setFormError(result.message);
        setLoading(false);
        return;
      }

      setInitialData({
        client_name: result.data.client_name,
        project_name: result.data.project_name,
        description: result.data.description,
        status: result.data.status,
        priority: result.data.priority,
        start_date: result.data.start_date,
        due_date: result.data.due_date,
      });
      setLoading(false);
    }

    loadProject();
  }, [params.id]);

  async function handleSubmit(data: ProjectFormData) {
    setIsSubmitting(true);
    setErrors({});
    setFormError("");

    const result = await updateProject(params.id, data);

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

        <h1 className="mt-4 text-2xl font-semibold text-zinc-900">Edit Project</h1>
        <p className="mt-1 mb-6 text-sm text-zinc-600">
          Update the project details and save your changes.
        </p>

        {formError ? (
          <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}
          </p>
        ) : null}

        {loading ? (
          <p className="text-sm text-zinc-600">Loading project...</p>
        ) : initialData ? (
          <ProjectForm
            initialData={initialData}
            submitLabel="Save Changes"
            onSubmit={handleSubmit}
            errors={errors}
            isSubmitting={isSubmitting}
          />
        ) : null}
      </main>
    </RequireAuth>
  );
}
