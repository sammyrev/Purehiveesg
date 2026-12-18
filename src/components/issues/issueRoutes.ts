export type IssueRole = "admin" | "supervisor";

export function issueRoutes(role: IssueRole) {
  const issues = role === "supervisor" ? "/supervisor/issues" : "/admin/issues";
  return { issues, issue: (id: string) => `${issues}/${id}` };
}
