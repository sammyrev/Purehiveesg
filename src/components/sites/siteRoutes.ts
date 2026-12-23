import { useParams } from "next/navigation";

export type SiteRole = "admin" | "supervisor";

/** The pages of one site, for a role. Without a site id the site links go back to the sites list. */
export function siteRoutes(role: SiteRole, site_id?: string | null) {
  const root = role === "supervisor" ? "/supervisor" : "/admin";
  const sites = `${root}/sites`;
  const site = site_id ? `${sites}/${site_id}` : sites;
  return {
    sitesLabel: role === "supervisor" ? "My sites" : "Sites",
    sites,
    site,
    siteEvidence: `${site}/evidence`,
    siteIssues: `${site}/issues`,
    siteRequirements: `${site}/requirements`,
    evidenceRecord: (id: string) => `${root}/evidence/${id}`,
    issue: (id: string) => `${root}/issues/${id}`,
  };
}

/** The routes for the site named in the page address (/…/sites/[siteId]/…). */
export function useSiteRoutes(role: SiteRole) {
  const params = useParams<{ siteId?: string }>();
  return { site_id: params.siteId ?? null, routes: siteRoutes(role, params.siteId ?? null) };
}
