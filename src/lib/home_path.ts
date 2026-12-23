import type { AuthUser } from "@/lib/api_types";
import { read_stored_workspace_id } from "@/lib/session";

/** WHAT: the role this person is acting as: the workspace they last used (if they still belong to it), else their first workspace, else their account role. */
export const acting_role = (user: AuthUser | null): AuthUser["role"] => {
  const workspaces = user?.workspaces ?? [];
  const saved = read_stored_workspace_id();
  const current = workspaces.find((workspace) => workspace.workspace_id === saved) ?? workspaces[0];
  return current?.role ?? user?.role ?? "admin";
};

/** WHAT: the dashboard this person lands on after signing in: admins to the admin dashboard (or company setup if unfinished), supervisors to theirs, operatives to theirs. */
export const home_path_for = (user: AuthUser | null): string => {
  const role = acting_role(user);
  if (role === "supervisor") return "/supervisor/dashboard";
  if (role === "operator") return "/operative/dashboard";
  return user?.onboarding_step === "complete" ? "/admin/dashboard" : "/admin/onboarding?step=1";
};
