export type ReportRole = "admin" | "supervisor";

export function reportsRoot(role: ReportRole) {
  return role === "supervisor" ? "/supervisor/reports" : "/admin/reports";
}
