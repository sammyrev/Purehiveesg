/* eslint-disable @next/next/no-img-element -- Site detail icons are local SVG exports. */
"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import { SiteTabs } from "./SiteTabs";
import { siteRoutes, type SiteRole } from "./siteRoutes";
import baseStyles from "./SiteOverview.module.css";
import styles from "./SiteIssues.module.css";

type IconName = "activity" | "alert" | "chevron-down" | "chevron-left" | "clipboard" | "contract" | "file" | "grid" | "logout" | "message" | "settings" | "sites" | "team";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={baseStyles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const issueStats = [
  { label: "Open", value: "0", tone: "open" },
  { label: "Assigned", value: "1", tone: "assigned" },
  { label: "In progress", value: "0", tone: "progress" },
  { label: "Awaiting verification", value: "1", tone: "awaiting" },
  { label: "Reopened", value: "0", tone: "reopened" },
  { label: "Resolved (30d)", value: "6", tone: "resolved" },
] as const;

const issues = [
  { id: "IS-0317", title: "Damaged washroom tap", detail: "Canary Wharf Tower · L2 washrooms", mobileDetail: "L2 washrooms · due 14:00", priority: "High", priorityTone: "high", assignee: "Joseph Bello", initials: "JB", mobileAssignee: "Joseph Bello", mobileInitials: "JB", due: "Today 14:00", status: "Awaiting verification", statusTone: "awaiting", age: "2h" },
  { id: "IS-0320", title: "Soap dispenser broken", detail: "Canary Wharf Tower · L5 washrooms", mobileDetail: "L5 washrooms · due tomorrow", priority: "Medium", priorityTone: "medium", assignee: "Joseph Bello", initials: "JB", mobileAssignee: "Grace Kowalski", mobileInitials: "GK", due: "Tomorrow", status: "Assigned", statusTone: "assigned", age: "2h" },
] as const;

function Pill({ children, className }: { children: ReactNode; className: string }) {
  return <span className={`${styles.issuePill} ${className}`}><i />{children}</span>;
}

export function SiteIssues({ role = "admin" }: { role?: SiteRole }) {
  const routes = siteRoutes(role);
  const loading = useDemoLoading();

  return <main className={baseStyles.page}>
    <AdminSidebar role={role} />

    <section className={baseStyles.main}>
      <header className={baseStyles.topbar}><p className={baseStyles.breadcrumb}>{routes.sitesLabel} / Canary Wharf Tower / Issues</p><label className={baseStyles.globalSearch}><img src="/assets/site-detail/search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={baseStyles.notification} type="button" aria-label="Notifications"><img src="/assets/site-detail/bell.svg" alt="" /></button></header>

      <div className={baseStyles.content}>
        {loading ? <DemoSkeleton variant="site" /> : <>
          <header className={baseStyles.mobileSiteTop}>
            <Link className={baseStyles.mobileBack} href={routes.sites} aria-label="Back to sites"><Icon name="chevron-left" size={20} /></Link>
            <h1 className={baseStyles.mobileSiteTitle}>Canary Wharf Tower</h1>
            <div className={baseStyles.mobileMoreWrap}><button className={baseStyles.mobileMore} type="button" aria-label="More site options"><span aria-hidden="true">•••</span></button></div>
          </header>

          <div className={baseStyles.breadcrumbRow}><Link href={routes.sites}>{routes.sitesLabel}</Link><img src="/assets/site-detail/chevron-right.svg" alt="" /><Link href={routes.site}>Canary Wharf Tower</Link><img src="/assets/site-detail/chevron-right.svg" alt="" /><span>Issues</span></div>

          <div className={baseStyles.siteHeader}>
            <Link className={baseStyles.backButton} href={routes.site} aria-label="Back to site"><Icon name="chevron-left" size={20} /></Link>
            <div className={baseStyles.siteIconTile}><img src="/assets/site-detail/building.svg" alt="" /></div>
            <div className={baseStyles.siteHeaderCopy}>
              <div className={baseStyles.siteTitleRow}><h1 className={baseStyles.desktopSiteTitle}>Canary Wharf Tower</h1><div className={baseStyles.siteBadgeRow}><span className={baseStyles.activeBadge}><img src="/assets/site-detail/dot-active.svg" alt="" />Active</span><span className={baseStyles.contractsBadge}><img src="/assets/site-detail/neutral-dot.svg" alt="" />2 contracts</span></div></div>
              <div className={baseStyles.siteMetaRow}><span className={baseStyles.desktopMeta}><img src="/assets/site-detail/pin.svg" alt="" />25 Canada Square, London E14 5LQ</span><span className={baseStyles.desktopMeta}><img src="/assets/site-detail/contract.svg" alt="" />Meridian Facilities · 2 contracts</span><span className={baseStyles.mobileMeta}><img src="/assets/site-detail/pin.svg" alt="" />25 Canada Square, E14 · Meridian Facilities</span></div>
            </div>
            <div className={baseStyles.siteActions}><button className={baseStyles.secondaryButton} type="button"><img src="/assets/site-detail/edit.svg" alt="" />Edit site</button><button className={baseStyles.primaryButton} type="button"><img src="/assets/site-detail/report.svg" alt="" />Generate report</button></div>
          </div>

          <SiteTabs current="issues" role={role} />

          <section className={styles.issueStats} aria-label="Issue status summary">
            {issueStats.map((stat) => <article className={styles.issueStat} key={stat.label}><Pill className={styles[`issuePill${stat.tone[0].toUpperCase()}${stat.tone.slice(1)}`]}>{stat.label}</Pill><strong>{stat.value}</strong></article>)}
          </section>

          <section className={styles.issueTable} aria-label="Issues">
            <div className={styles.issueTableHeader}><span>ID</span><span>Issue</span><span>Priority</span><span>Assigned to</span><span>Due</span><span>Status</span><span>Age</span></div>
            {issues.map((issue) => <Link className={styles.issueTableRow} href={routes.issue(issue.id)} key={issue.id}>
              <span className={styles.issueId}>{issue.id}</span>
              <span className={styles.issueDetail}><strong>{issue.title}</strong><small>{issue.detail}</small></span>
              <Pill className={styles[`issuePill${issue.priorityTone[0].toUpperCase()}${issue.priorityTone.slice(1)}`]}>{issue.priority}</Pill>
              <span className={styles.assignee}><i>{issue.initials}</i>{issue.assignee}</span>
              <span>{issue.due}</span>
              <Pill className={styles[`issuePill${issue.statusTone[0].toUpperCase()}${issue.statusTone.slice(1)}`]}>{issue.status}</Pill>
              <span>{issue.age}</span>
            </Link>)}
          </section>

          <section className={styles.mobileIssueList} aria-label="Issues">
            {issues.map((issue) => <Link className={styles.issueCard} href={routes.issue(issue.id)} key={issue.id}>
              <div className={styles.issueCardTop}><span className={styles.issueId}>{issue.id}</span><Pill className={styles[`issuePill${issue.priorityTone[0].toUpperCase()}${issue.priorityTone.slice(1)}`]}>{issue.priority}</Pill><Pill className={styles[`issuePill${issue.statusTone[0].toUpperCase()}${issue.statusTone.slice(1)}`]}>{issue.status}</Pill></div>
              <h2>{issue.title}</h2>
              <p>{issue.mobileDetail}</p>
              <div className={styles.mobileAssignee}><i>{issue.mobileInitials}</i><span>{issue.mobileAssignee}</span></div>
            </Link>)}
          </section>
        </>}
      </div>
    </section>
    <MobileFooter role={role} />
  </main>;
}
