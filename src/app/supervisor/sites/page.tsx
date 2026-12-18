/* eslint-disable @next/next/no-img-element -- Site icons are local Figma-exported assets. */

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { MobileFooter } from "@/components/MobileFooter";
import styles from "./page.module.css";

type FilterKey = "all" | "attention" | "archived";

const filters: Array<{ key: FilterKey; desktop: string; mobile: string }> = [
  { key: "all", desktop: "My sites · 4", mobile: "All · 12" },
  { key: "attention", desktop: "Needs attention · 3", mobile: "Needs attention · 3" },
  { key: "archived", desktop: "Archived · 1", mobile: "Archived · 1" },
];

const sites = [
  { slug: "canary-wharf-tower", name: "Canary Wharf Tower", address: "25 Canada Square, E14", client: "Meridian Facilities", supervisor: "Tunde A.", initials: "TA", coverage: 84, issues: "2 open", issueTone: "warning", last: "08:42 today", tags: ["attention"] },
  { slug: "one-riverside", name: "One Riverside", address: "1 Riverside Walk, SE1", client: "Riverside Estates", supervisor: "Tunde A.", initials: "TA", coverage: 91, issues: "1 open", issueTone: "warning", last: "07:15 today", tags: ["attention"] },
  { slug: "elm-court-housing", name: "Elm Court Housing", address: "Elm Court, N7", client: "Islington Homes", supervisor: "Tunde A.", initials: "TA", coverage: 88, issues: "—", issueTone: "none", last: "Today, 06:40", tags: ["archived"] },
  { slug: "kingsway-offices", name: "Kingsway Offices", address: "70 Kingsway, WC2", client: "Meridian Facilities", supervisor: "Tunde A.", initials: "TA", coverage: 73, issues: "1 open", issueTone: "warning", last: "2 days ago", tags: ["attention"] },
] as const;

function coverageClass(coverage: number) {
  return coverage >= 90 ? styles.progressSuccess : coverage < 75 ? styles.progressDanger : styles.progressWarning;
}

function SiteIcon({ className = "" }: { className?: string }) {
  return <span className={className}><img src="/assets/dashboard/sites-building.svg" alt="" /></span>;
}

function IssueBadge({ site, mobile = false }: { site: (typeof sites)[number]; mobile?: boolean }) {
  if (site.issueTone === "none") {
    return mobile ? <span className={styles.mobileChevron}><img src="/assets/dashboard/sites-chevron-right.svg" alt="" /></span> : <span className={styles.noIssues}>{site.issues}</span>;
  }
  return <span className={`${mobile ? styles.mobileIssueBadge : styles.issueBadge} ${styles.issueBadgeWarning}`}><img src="/assets/dashboard/sites-dot.svg" alt="" />{site.issues}</span>;
}

function DesktopSiteRow({ site }: { site: (typeof sites)[number] }) {
  return <Link className={styles.tableRow} href={`/supervisor/sites/${site.slug}`}>
    <div className={styles.siteCell}><SiteIcon className={styles.siteIcon} /><span className={styles.siteCopy}><strong>{site.name}</strong><small>{site.address}</small></span></div>
    <span className={styles.cellText}>{site.client}</span>
    <div className={styles.supervisorCell}><span className={styles.supervisorAvatar}>{site.initials}</span><span>{site.supervisor}</span></div>
    <div className={styles.coverageCell}><span className={styles.progressTrack}><i className={coverageClass(site.coverage)} style={{ width: `${site.coverage}%` }} /></span><strong>{site.coverage}%</strong></div>
    <div className={styles.issuesCell}><IssueBadge site={site} /></div>
    <span className={`${styles.cellText} ${site.last === "2 days ago" ? styles.mutedText : ""}`}>{site.last}</span>
    <span className={styles.rowChevron}><img src="/assets/dashboard/sites-chevron-right.svg" alt="" /></span>
  </Link>;
}

function MobileSiteCard({ site }: { site: (typeof sites)[number] }) {
  return <Link className={styles.mobileSiteCard} href={`/supervisor/sites/${site.slug}`}>
    <div className={styles.mobileSiteCardTop}><SiteIcon className={styles.mobileSiteIcon} /><span className={styles.mobileSiteCopy}><strong>{site.name}</strong><small>{site.client} · {site.supervisor}</small></span><IssueBadge site={site} mobile /></div>
    <div className={styles.mobileCoverage}><span className={styles.mobileProgressTrack}><i className={coverageClass(site.coverage)} style={{ width: `${site.coverage}%` }} /></span><strong>{site.coverage}%</strong></div>
  </Link>;
}

export default function SupervisorSitesPage() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredSites = useMemo(() => sites.filter((site) => {
    const matchesQuery = !normalizedQuery || [site.name, site.address, site.client, site.supervisor].some((value) => value.toLowerCase().includes(normalizedQuery));
    const matchesFilter = filter === "all" || (site.tags as readonly FilterKey[]).includes(filter);
    return matchesQuery && matchesFilter;
  }), [filter, normalizedQuery]);

  return <main className={styles.page}>
    <AdminSidebar role="supervisor" />
    <section className={styles.main}>
      <DashboardTopbar breadcrumb="My sites" className={styles.supervisorTopbar} />
      <div className={styles.content}>
        <header className={styles.mobileHeader}><h1>My sites</h1><button type="button" aria-label="More site options">•••</button></header>
        <div className={styles.mobileControls}>
          <label className={styles.mobileSearch}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sites" aria-label="Search sites" /></label>
          <div className={styles.mobileFilters}>{filters.map((item) => <button className={`${styles.filterChip} ${filter === item.key ? styles.filterChipActive : ""}`} type="button" key={item.key} onClick={() => setFilter(item.key)}>{item.mobile}</button>)}</div>
        </div>
        <div className={styles.mobileList}>{filteredSites.map((site) => <MobileSiteCard site={site} key={site.slug} />)}</div>

        <header className={styles.pageHeader}><div><h1>My sites</h1><p>The 4 sites you supervise.</p></div></header>
        <div className={styles.filters}><div className={styles.filterChips}>{filters.map((item) => <button className={`${styles.filterChip} ${filter === item.key ? styles.filterChipActive : ""}`} type="button" key={item.key} onClick={() => setFilter(item.key)}>{item.desktop}</button>)}</div><span className={styles.filterSpacer} /><label className={styles.tableSearch}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sites" aria-label="Search sites" /></label></div>
        <div className={styles.tableScroll}><section className={styles.tableCard}><div className={styles.tableHeader}><span>Site</span><span>Client</span><span>Supervisor</span><span>Evidence coverage</span><span>Open issues</span><span>Last evidence</span><span /></div>{filteredSites.map((site) => <DesktopSiteRow site={site} key={site.slug} />)}</section></div>
      </div>
    </section>
    <MobileFooter role="supervisor" />
  </main>;
}
