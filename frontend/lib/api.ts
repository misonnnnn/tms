import type {
  Project,
  ProjectFormData,
  ProjectListParams,
  ValidationErrors,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api";

type ApiSuccess<T> = {
  ok: true;
  data: T;
};

type ApiFailure = {
  ok: false;
  status: number;
  message: string;
  errors?: ValidationErrors;
};

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
      ...options,
    });

    if (response.status === 204) {
      return { ok: true, data: undefined as T };
    }

    const json = await response.json();

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: json.message ?? "Something went wrong.",
        errors: json.errors,
      };
    }

    return { ok: true, data: (json.data ?? json) as T };
  } catch {
    return {
      ok: false,
      status: 0,
      message: "Could not connect to the API. Is the backend running?",
    };
  }
}

export function getProjects(params: ProjectListParams = {}) {
  const query = new URLSearchParams();

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  if (params.status) {
    query.set("status", params.status);
  }

  if (params.priority) {
    query.set("priority", params.priority);
  }

  if (params.sort_by) {
    query.set("sort_by", params.sort_by);
  }

  if (params.sort_dir) {
    query.set("sort_dir", params.sort_dir);
  }

  const queryString = query.toString();

  return request<Project[]>(`/projects${queryString ? `?${queryString}` : ""}`);
}

export function getProject(id: number | string) {
  return request<Project>(`/projects/${id}`);
}

export function createProject(payload: ProjectFormData) {
  return request<Project>("/projects", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateProject(id: number | string, payload: ProjectFormData) {
  return request<Project>(`/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteProject(id: number | string) {
  return request<void>(`/projects/${id}`, {
    method: "DELETE",
  });
}
