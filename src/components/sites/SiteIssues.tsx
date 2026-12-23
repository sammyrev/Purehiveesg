/* eslint-disable @next/next/no-img-element -- Site detail icons are local SVG exports. */
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { SiteTabs } from "./SiteTabs";
import { short_ref, when_label, type ApiIssue } from "@/lib/work_types";
import { useResource } from "@/store/useResource";
import { useSiteRoutes, type SiteRole } from "./siteRoutes";
import { useSiteInfo } from "./useSiteInfo";
import baseStyles from "./SiteOverview.module.css";
import styles from "./SiteIssues.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";

type IconName =
  | "activity"
  | "alert"
  | "chevron-down"
  | "chevron-left"
  | "clipboard"
  | "contract"
  | "file"
  | "grid"
  | "logout"
  | "message"
  | "settings"
  | "sites"
  | "team";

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
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={baseStyles.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

const state_labels: Record<string, { label: string; tone: string }> = {
  open: { label: "Open", tone: "open" },
  assigned: { label: "Assigned", tone: "assigned" },
  in_progress: { label: "In progress", tone: "progress" },
  awaiting_verification: { label: "Awaiting verification", tone: "awaiting" },
  reopened: { label: "Reopened", tone: "reopened" },
  resolved: { label: "Resolved", tone: "resolved" },
};
const initials_of = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const cap = (text: string): string => text[0].toUpperCase() + text.slice(1);

function Pill({ children, className }: { children: ReactNode; className: string }) {
  return (
    <span className={`${styles.issuePill} ${className}`}>
      <i />
      {children}
    </span>
  );
}

export function SiteIssues({ role = "admin" }: { role?: SiteRole }) {
  const { site_id, routes } = useSiteRoutes(role);
  const info = useSiteInfo(site_id);
  const list = useResource<{ issues: ApiIssue[] }>(
    `site:${site_id}:issues-all`,
    site_id ? `/api/issues?site_id=${site_id}&page_size=100` : null,
  );
  const loading = info.loading || (list.loading && !list.data);
  const rows = list.data?.issues ?? [];
  const issueStats = Object.entries(state_labels).map(([state, item]) => ({
    label: item.label,
    tone: item.tone,
    value: fmt_count(rows.filter((issue) => issue.state === state).length),
  }));
  const issues = rows.map((issue) => {
    const status = state_labels[issue.state] ?? { label: issue.state, tone: "open" };
    const assignee = issue.assignee_name ?? "Unassigned";
    return {
      id: issue.issue_id,
      ref: short_ref("IS", issue.issue_id),
      title: issue.title,
      detail: `${info.name} · ${cap(issue.category)}`,
      mobileDetail: `${cap(issue.category)} · due ${when_label(issue.due_at)}`,
      priority: cap(issue.priority),
      priorityTone: issue.priority,
      assignee,
      initials: initials_of(assignee),
      mobileAssignee: assignee,
      mobileInitials: initials_of(assignee),
      due: issue.overdue ? `Overdue · ${when_label(issue.due_at)}` : when_label(issue.due_at),
      status: status.label,
      statusTone: status.tone,
      age: when_label(issue.reported_at),
    };
  });

  const paging = usePagination(issues, site_id ?? "");

  return (
    <main className={baseStyles.page}>
      <AdminSidebar role={role} />

      <section className={baseStyles.main}>
        <header className={baseStyles.topbar}>
          <p className={baseStyles.breadcrumb}>
            {routes.sitesLabel} / {info.name} / Issues
          </p>
          <GlobalSearch className={baseStyles.globalSearch} icon="/assets/site-detail/search.svg" />
          <NotificationBell />
        </header>

        <div className={baseStyles.content}>
          {loading ? (
            <DemoSkeleton variant="site" />
          ) : (
            <>
              <header className={baseStyles.mobileSiteTop}>
                <Link className={baseStyles.mobileBack} href={routes.sites} aria-label="Back to sites">
                  <Icon name="chevron-left" size={20} />
                </Link>
                <h1 className={baseStyles.mobileSiteTitle}>{info.name}</h1>
                <div className={baseStyles.mobileMoreWrap}>
                  <button className={baseStyles.mobileMore} type="button" aria-label="More site options">
                    <span aria-hidden="true">•••</span>
                  </button>
                </div>
              </header>

              <div className={baseStyles.breadcrumbRow}>
                <Link href={routes.sites}>{routes.sitesLabel}</Link>
                <img src="/assets/site-detail/chevron-right.svg" alt="" />
                <Link href={routes.site}>{info.name}</Link>
                <img src="/assets/site-detail/chevron-right.svg" alt="" />
                <span>Issues</span>
              </div>

              <div className={baseStyles.siteHeader}>
                <Link className={baseStyles.backButton} href={routes.site} aria-label="Back to site">
                  <Icon name="chevron-left" size={20} />
                </Link>
                <div className={baseStyles.siteIconTile}>
                  <img src="/assets/site-detail/building.svg" alt="" />
                </div>
                <div className={baseStyles.siteHeaderCopy}>
                  <div className={baseStyles.siteTitleRow}>
                    <h1 className={baseStyles.desktopSiteTitle}>{info.name}</h1>
                    <div className={baseStyles.siteBadgeRow}>
                      <span className={baseStyles.activeBadge}>
                        <img src="/assets/site-detail/dot-active.svg" alt="" />
                        {info.active ? "Active" : "Archived"}
                      </span>
                    </div>
                  </div>
                  <div className={baseStyles.siteMetaRow}>
                    <span className={baseStyles.desktopMeta}>
                      <img src="/assets/site-detail/pin.svg" alt="" />
                      {info.address}
                    </span>
                    <span className={baseStyles.desktopMeta}>
                      <img src="/assets/site-detail/contract.svg" alt="" />
                      {info.client_name}
                    </span>
                    <span className={baseStyles.mobileMeta}>
                      <img src="/assets/site-detail/pin.svg" alt="" />
                      {info.address} · {info.client_name}
                    </span>
                  </div>
                </div>
                <div className={baseStyles.siteActions}>
                  {role === "admin" ? (
                    <Link className={baseStyles.secondaryButton} href={routes.site}>
                      <img src="/assets/site-detail/edit.svg" alt="" />
                      Edit site
                    </Link>
                  ) : null}
                  <Link className={baseStyles.primaryButton} href={`/${role}/reports/new`}>
                    <img src="/assets/site-detail/report.svg" alt="" />
                    Generate report
                  </Link>
                </div>
              </div>

              <SiteTabs current="issues" role={role} />

              <section className={styles.issueStats} aria-label="Issue status summary">
                {issueStats.map((stat) => (
                  <article className={styles.issueStat} key={stat.label}>
                    <Pill className={styles[`issuePill${stat.tone[0].toUpperCase()}${stat.tone.slice(1)}`]}>{stat.label}</Pill>
                    <strong>{stat.value}</strong>
                  </article>
                ))}
              </section>

              <section className={styles.issueTable} aria-label="Issues">
                {issues.length > 0 ? (
                  <div className={styles.issueTableHeader}>
                    <span>ID</span>
                    <span>Issue</span>
                    <span>Priority</span>
                    <span>Assigned to</span>
                    <span>Due</span>
                    <span>Status</span>
                    <span>Age</span>
                  </div>
                ) : null}
                {paging.rows.map((issue) => (
                  <Link prefetch={false} className={styles.issueTableRow} href={routes.issue(issue.id)} key={issue.id}>
                    <span className={styles.issueId}>{issue.ref}</span>
                    <span className={styles.issueDetail}>
                      <strong>{issue.title}</strong>
                      <small>{issue.detail}</small>
                    </span>
                    <Pill className={styles[`issuePill${issue.priorityTone[0].toUpperCase()}${issue.priorityTone.slice(1)}`]}>
                      {issue.priority}
                    </Pill>
                    <span className={issue.assignee === "Unassigned" ? `${styles.assignee} ${styles.unassigned}` : styles.assignee}>
                      {issue.assignee}
                    </span>
                    <span>{issue.due}</span>
                    <Pill className={styles[`issuePill${issue.statusTone[0].toUpperCase()}${issue.statusTone.slice(1)}`]}>
                      {issue.status}
                    </Pill>
                    <span>{issue.age}</span>
                  </Link>
                ))}
                {issues.length === 0 ? (
                  <EmptyBasket title="No issues at this site" copy="Issues raised here will appear in this list." />
                ) : null}
              </section>

              <section className={styles.mobileIssueList} aria-label="Issues">
                {paging.rows.map((issue) => (
                  <Link prefetch={false} className={styles.issueCard} href={routes.issue(issue.id)} key={issue.id}>
                    <div className={styles.issueCardTop}>
                      <span className={styles.issueId}>{issue.ref}</span>
                      <Pill className={styles[`issuePill${issue.priorityTone[0].toUpperCase()}${issue.priorityTone.slice(1)}`]}>
                        {issue.priority}
                      </Pill>
                      <Pill className={styles[`issuePill${issue.statusTone[0].toUpperCase()}${issue.statusTone.slice(1)}`]}>
                        {issue.status}
                      </Pill>
                    </div>
                    <h2>{issue.title}</h2>
                    <p>{issue.mobileDetail}</p>
                    <div className={styles.mobileAssignee}>
                      <i>{issue.mobileInitials}</i>
                      <span>{issue.mobileAssignee}</span>
                    </div>
                  </Link>
                ))}
              </section>
              {issues.length > 0 ? <Pagination state={paging} noun="issues" /> : null}
            </>
          )}
        </div>
      </section>
      <MobileFooter role={role} />
    </main>
  );
}
