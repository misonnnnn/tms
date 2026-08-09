"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { deleteProject, getProjects } from "@/lib/api";
import type { Project } from "@/lib/types";

const statusLabels: Record<Project["status"], string> = {
  planning: "Planning",
  in_progress: "In Progress",
  on_hold: "On Hold",
  completed: "Completed",
};

const priorityLabels: Record<Project["priority"], string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  async function loadProjects(search = "") {
    setLoading(true);
    setError("");

    const result = await getProjects(search);

    if (!result.ok) {
      setError(result.message);
      setProjects([]);
    } else {
      setProjects(result.data);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadProjects();
  }, []);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextSearch = searchInput.trim();
    setActiveSearch(nextSearch);
    loadProjects(nextSearch);
  }

  function handleClearSearch() {
    setSearchInput("");
    setActiveSearch("");
    loadProjects("");
  }

  async function handleDelete(project: Project) {
    const confirmed = window.confirm(
      `Delete "${project.project_name}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(project.id);
    const result = await deleteProject(project.id);
    setDeletingId(null);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setProjects((current) => current.filter((item) => item.id !== project.id));
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Projects</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Track client projects, status, and priorities.
          </p>
        </div>

        <Link
          href="/projects/new"
          className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
        >
          Create Project
        </Link>
      </div>

      <form onSubmit={handleSearch} className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search by client, project name, or description..."
          className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
          >
            Search
          </button>
          {activeSearch ? (
            <button
              type="button"
              onClick={handleClearSearch}
              className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Clear
            </button>
          ) : null}
        </div>
      </form>

      {error ? (
        <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-zinc-600">Loading projects...</p>
      ) : projects.length === 0 ? (
        <div className="rounded-md border border-dashed border-zinc-300 px-4 py-10 text-center">
          {activeSearch ? (
            <p className="text-sm text-zinc-600">
              No projects found for &quot;{activeSearch}&quot;.
            </p>
          ) : (
            <>
              <p className="text-sm text-zinc-600">No projects yet.</p>
              <Link
                href="/projects/new"
                className="mt-3 inline-block text-sm font-medium text-zinc-900 underline"
              >
                Create your first project
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-zinc-200">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-zinc-50 text-zinc-600">
              <tr>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Due Date</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-t border-zinc-200">
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {project.project_name}
                  </td>
                  <td className="px-4 py-3 text-zinc-700">{project.client_name}</td>
                  <td className="px-4 py-3 text-zinc-700">
                    {statusLabels[project.status]}
                  </td>
                  <td className="px-4 py-3 text-zinc-700">
                    {priorityLabels[project.priority]}
                  </td>
                  <td className="px-4 py-3 text-zinc-700">{project.due_date}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/projects/${project.id}/edit`}
                        className="text-zinc-900 underline"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        disabled={deletingId === project.id}
                        className="text-red-600 underline disabled:opacity-60"
                      >
                        {deletingId === project.id ? "Deleting..." : "Delete"}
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
  );
}
