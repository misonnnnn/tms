import type { FormEvent, ReactNode } from "react";
import type { ProjectFormData, ProjectPriority, ProjectStatus, ValidationErrors } from "@/lib/types";

type ProjectFormProps = {
  initialData?: ProjectFormData;
  submitLabel: string;
  onSubmit: (data: ProjectFormData) => Promise<void>;
  errors?: ValidationErrors;
  isSubmitting?: boolean;
};

const statuses: { value: ProjectStatus; label: string }[] = [
  { value: "planning", label: "Planning" },
  { value: "in_progress", label: "In Progress" },
  { value: "on_hold", label: "On Hold" },
  { value: "completed", label: "Completed" },
];

const priorities: { value: ProjectPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const emptyForm: ProjectFormData = {
  client_name: "",
  project_name: "",
  description: "",
  status: "",
  priority: "",
  start_date: "",
  due_date: "",
};

export default function ProjectForm({
  initialData,
  submitLabel,
  onSubmit,
  errors = {},
  isSubmitting = false,
}: ProjectFormProps) {
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const data: ProjectFormData = {
      client_name: String(formData.get("client_name") ?? ""),
      project_name: String(formData.get("project_name") ?? ""),
      description: String(formData.get("description") ?? ""),
      status: String(formData.get("status") ?? "") as ProjectFormData["status"],
      priority: String(formData.get("priority") ?? "") as ProjectFormData["priority"],
      start_date: String(formData.get("start_date") ?? ""),
      due_date: String(formData.get("due_date") ?? ""),
    };

    await onSubmit(data);
  }

  const values = initialData ?? emptyForm;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Client Name" name="client_name" error={errors.client_name?.[0]}>
        <input
          id="client_name"
          name="client_name"
          defaultValue={values.client_name}
          className={inputClass}
          required
        />
      </Field>

      <Field label="Project Name" name="project_name" error={errors.project_name?.[0]}>
        <input
          id="project_name"
          name="project_name"
          defaultValue={values.project_name}
          className={inputClass}
          required
        />
      </Field>

      <Field label="Description" name="description" error={errors.description?.[0]}>
        <textarea
          id="description"
          name="description"
          defaultValue={values.description}
          rows={4}
          className={inputClass}
          required
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status" name="status" error={errors.status?.[0]}>
          <select
            id="status"
            name="status"
            defaultValue={values.status}
            className={inputClass}
            required
          >
            <option value="">Select status</option>
            {statuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Priority" name="priority" error={errors.priority?.[0]}>
          <select
            id="priority"
            name="priority"
            defaultValue={values.priority}
            className={inputClass}
            required
          >
            <option value="">Select priority</option>
            {priorities.map((priority) => (
              <option key={priority.value} value={priority.value}>
                {priority.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start Date" name="start_date" error={errors.start_date?.[0]}>
          <input
            id="start_date"
            name="start_date"
            type="date"
            defaultValue={values.start_date}
            className={inputClass}
            required
          />
        </Field>

        <Field label="Due Date" name="due_date" error={errors.due_date?.[0]}>
          <input
            id="due_date"
            name="due_date"
            type="date"
            defaultValue={values.due_date}
            className={inputClass}
            required
          />
        </Field>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-zinc-700">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

const inputClass =
  "w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500";
