export type ProjectStatus = "planning" | "in_progress" | "on_hold" | "completed";
export type ProjectPriority = "low" | "medium" | "high";

export type Project = {
  id: number;
  client_name: string;
  project_name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  start_date: string;
  due_date: string;
  created_at?: string;
  updated_at?: string;
};

export type ProjectFormData = {
  client_name: string;
  project_name: string;
  description: string;
  status: ProjectStatus | "";
  priority: ProjectPriority | "";
  start_date: string;
  due_date: string;
};

export type ProjectListParams = {
  search?: string;
  status?: ProjectStatus | "";
  priority?: ProjectPriority | "";
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

export type UserRole = "admin" | "pm";

export type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at?: string;
  updated_at?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  user: User;
};

export type ProfileFormData = {
  name: string;
  email: string;
};

export type PasswordFormData = {
  current_password: string;
  password: string;
  password_confirmation: string;
};

export type UserFormData = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: UserRole | "";
};

export type ValidationErrors = Record<string, string[]>;
