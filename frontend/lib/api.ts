import { clearAuth, getToken } from "./auth";
import type {
  LoginPayload,
  LoginResponse,
  PasswordFormData,
  ProfileFormData,
  Project,
  ProjectFormData,
  ProjectListParams,
  User,
  UserFormData,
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
  auth = true,
): Promise<ApiResult<T>> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string> | undefined),
    };

    if (auth) {
      const token = getToken();

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });

    if (response.status === 401 && auth) {
      clearAuth();

      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.location.href = "/login";
      }

      return {
        ok: false,
        status: 401,
        message: "Please log in to continue.",
      };
    }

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

export function login(payload: LoginPayload) {
  return request<LoginResponse>(
    "/login",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    false,
  );
}

export function getCurrentUser() {
  return request<User>("/user");
}

export function logout() {
  return request<{ message: string }>("/logout", {
    method: "POST",
  });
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

export function updateProfile(payload: ProfileFormData) {
  return request<User>("/settings/profile", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function updatePassword(payload: PasswordFormData) {
  return request<{ message: string }>("/settings/password", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function getUsers() {
  return request<User[]>("/users");
}

export function getUser(id: number | string) {
  return request<User>(`/users/${id}`);
}

export function createUser(payload: UserFormData) {
  return request<User>("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateUser(id: number | string, payload: Partial<UserFormData>) {
  return request<User>(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteUser(id: number | string) {
  return request<void>(`/users/${id}`, {
    method: "DELETE",
  });
}
