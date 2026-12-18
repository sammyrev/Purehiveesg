export type SiteRole = "admin" | "supervisor";

export function siteRoutes(role: SiteRole) {
  const root = role === "supervisor" ? "/supervisor" : "/admin";
  const sites = `${root}/sites`;
  const site = `${sites}/canary-wharf-tower`;
  return {
    sitesLabel: role === "supervisor" ? "My sites" : "Sites",
    sites,
    site,
    siteEvidence: `${site}/evidence`,
    siteIssues: `${site}/issues`,
    siteRequirements: `${site}/requirements`,
    evidenceRecord: `${root}/evidence/ev-20481`,
    issue: (id: string) => `${root}/issues/${id}`,
  };
}
