"use client";

import Link from "next/link";
import { fmt_count } from "@/lib/format";
import { useResource } from "@/store/useResource";
import { useSiteRoutes, type SiteRole } from "./siteRoutes";
import styles from "./SiteTabs.module.css";

export type SiteTab = "overview" | "evidence" | "issues" | "requirements";

export function SiteTabs({ current, role = "admin" }: { current: SiteTab; role?: SiteRole }) {
  const { site_id, routes } = useSiteRoutes(role);
  const evidence = useResource<{ pagination: { total: number } }>(`site:${site_id}:evidence-count`, site_id ? `/api/evidence?site_id=${site_id}&page_size=1` : null);
  const issues = useResource<{ pagination: { total: number } }>(`site:${site_id}:issue-count`, site_id ? `/api/issues?site_id=${site_id}&state=open_work&page_size=1` : null);
  const evidence_total = evidence.data?.pagination.total;
  const issue_total = issues.data?.pagination.total;
  const tabs: Array<{ id: SiteTab; href: string; desktop: string; mobile: string }> = [
    { id: "overview", href: routes.site, desktop: "Overview", mobile: "Overview" },
    { id: "evidence", href: routes.siteEvidence, desktop: evidence_total === undefined ? "Evidence" : `Evidence (${fmt_count(evidence_total)})`, mobile: evidence_total === undefined ? "Evidence" : `Evidence ${fmt_count(evidence_total)}` },
    { id: "issues", href: routes.siteIssues, desktop: issue_total === undefined ? "Issues" : `Issues (${fmt_count(issue_total)})`, mobile: issue_total === undefined ? "Issues" : `Issues ${fmt_count(issue_total)}` },
    { id: "requirements", href: routes.siteRequirements, desktop: "Contract requirements", mobile: "Requirements" },
  ];
  return (
    <nav className={styles.tabs} aria-label="Site sections">
      {tabs.map((tab) => {
        const label = tab.desktop === tab.mobile ? tab.desktop : <><span className={styles.desktopLabel}>{tab.desktop}</span><span className={styles.mobileLabel}>{tab.mobile}</span></>;
        return tab.id === current ? (
          <button className={styles.tabActive} type="button" aria-current="page" key={tab.id}>{label}</button>
        ) : (
          <Link className={styles.tab} href={tab.href} key={tab.id}>{label}</Link>
        );
      })}
    </nav>
  );
}
