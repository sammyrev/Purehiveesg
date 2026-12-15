/* eslint-disable @next/next/no-img-element -- Figma-style interface icons are inline or local SVG assets. */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "chevron-down" | "clipboard" | "contract" | "export" | "file" | "grid" | "logout" | "message" | "more" | "plus" | "search" | "settings" | "sites" | "team" | "unassigned";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  export: <path d="M12 4v10m-4-4 4 4 4-4M5 18v2h14v-2" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <><circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" /></>,
  plus: <path d="M12 5v14m-7-7h14" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  unassigned: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={shell.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const primaryNav = [
  { label: "Dashboard", icon: "grid" as IconName, href: "/admin/dashboard" },
  { label: "Sites", icon: "sites" as IconName, href: "/admin/sites" },
  { label: "Evidence", icon: "clipboard" as IconName, count: "12", href: "/admin/evidence" },
  { label: "Issues", icon: "alert" as IconName, count: "5", href: "/admin/issues" },
  { label: "Contracts", icon: "contract" as IconName, href: "/admin/contracts" },
  { label: "Reports", icon: "file" as IconName },
];
const workspaceNav = [
  { label: "Audit history", icon: "activity" as IconName, href: "/admin/audit-history" },
  { label: "Team & roles", icon: "team" as IconName, href: "/admin/team" },
  { label: "Settings", icon: "settings" as IconName },
];

const statusSummary = [
  { label: "Open", value: 2, tone: "open" },
  { label: "Assigned", value: 2, tone: "assigned" },
  { label: "In progress", value: 1, tone: "progress" },
  { label: "Awaiting verification", value: 1, tone: "waiting" },
  { label: "Reopened", value: 1, tone: "reopened" },
  { label: "Resolved (30d)", value: 11, tone: "resolved" },
] as const;

const mobilePeriodStats = [
  { label: "Closed · 30 days", value: "46", note: "+8" },
  { label: "Avg. time to fix", value: "6h 12m", note: "Target < 24h" },
  { label: "Within SLA", value: "93%", note: "43 of 46" },
  { label: "Reopened", value: "4", note: "9%" },
] as const;

type Issue = {
  id: string;
  title: string;
  location: string;
  priority: "High" | "Medium" | "Low";
  assignee: string;
  initials?: string;
  shortName?: string;
  due: string;
  mobileDue: string;
  status: "Awaiting verification" | "Assigned" | "In progress" | "Reopened" | "Open" | "Resolved";
  age: string;
};

const issues: Issue[] = [
  { id: "IS-0318", title: "Spill in main lobby", location: "One Riverside · Lobby", priority: "Medium", assignee: "Unassigned", due: "—", mobileDue: "1h ago", status: "Open", age: "1h" },
  { id: "IS-0317", title: "Damaged washroom tap", location: "Canary Wharf Tower · L2 washrooms", priority: "High", assignee: "Joseph Bello", initials: "JB", shortName: "Joseph B.", due: "Today 14:00", mobileDue: "Due 14:00", status: "Awaiting verification", age: "2h" },
  { id: "IS-0316", title: "Blocked drain, kitchen", location: "St Anne's School · Kitchen", priority: "High", assignee: "Grace Kowalski", initials: "GK", shortName: "Grace K.", due: "Overdue · 5 Dec", mobileDue: "Overdue · 5 Dec", status: "Assigned", age: "1d" },
  { id: "IS-0314", title: "Graffiti — stairwell B", location: "One Riverside · Stairwell B", priority: "Medium", assignee: "Marcus Reid", initials: "MR", shortName: "Marcus R.", due: "10 Dec", mobileDue: "10 Dec", status: "In progress", age: "2d" },
  { id: "IS-0313", title: "Missing soap dispensers", location: "Harbour Medical · Ward 3", priority: "Medium", assignee: "Grace Kowalski", initials: "GK", shortName: "Grace K.", due: "9 Dec", mobileDue: "9 Dec", status: "Assigned", age: "3d" },
  { id: "IS-0311", title: "Stained carpet, room 4", location: "St Anne's School · Room 4", priority: "Low", assignee: "Marcus Reid", initials: "MR", shortName: "Marcus R.", due: "Overdue · 4 Dec", mobileDue: "Overdue · 4 Dec", status: "Reopened", age: "4d" },
  { id: "IS-0319", title: "Lift floor scuffed", location: "Kingsway Offices · Lift 2", priority: "Low", assignee: "Unassigned", due: "—", mobileDue: "20m ago", status: "Open", age: "20m" },
  { id: "IS-0315", title: "Paper towel dispenser jammed", location: "Harbour Medical · Ward 2", priority: "Medium", assignee: "Grace Kowalski", initials: "GK", shortName: "Grace K.", due: "7 Dec", mobileDue: "7 Dec", status: "Resolved", age: "1h 40m" },
  { id: "IS-0312", title: "Overflowing bins — loading bay", location: "Canary Wharf Tower · B1", priority: "High", assignee: "Joseph Bello", initials: "JB", shortName: "Joseph B.", due: "6 Dec", mobileDue: "6 Dec", status: "Resolved", age: "3h 05m" },
  { id: "IS-0309", title: "Broken toilet seat — L4", location: "Kingsway Offices · L4", priority: "Medium", assignee: "Marcus Reid", initials: "MR", shortName: "Marcus R.", due: "5 Dec", mobileDue: "5 Dec", status: "Resolved", age: "22h 10m" },
  { id: "IS-0308", title: "Mould on shower tiles", location: "Elm Court Housing · Block A", priority: "High", assignee: "Grace Kowalski", initials: "GK", shortName: "Grace K.", due: "4 Dec", mobileDue: "4 Dec", status: "Resolved", age: "2d 1h" },
  { id: "IS-0305", title: "Chewing gum on entrance mat", location: "One Riverside · Entrance", priority: "Low", assignee: "Marcus Reid", initials: "MR", shortName: "Marcus R.", due: "3 Dec", mobileDue: "3 Dec", status: "Resolved", age: "50m" },
];

const siteOptions = ["All sites", "Canary Wharf Tower", "St Anne's School", "One Riverside", "Harbour Medical", "Kingsway Offices"];
const priorityOptions = ["All priorities", "High", "Medium", "Low"];

type IssueFilter = "active" | "overdue" | "unassigned" | "assigned" | "closed";

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function statusTone(status: Issue["status"]) {
  return status === "Awaiting verification" ? "waiting" : status === "In progress" ? "progress" : status.toLowerCase();
}

function Badge({ children, tone }: { children: ReactNode; tone: string }) {
  const className = tone.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("");
  return <span className={`${styles.badge} ${styles[`badge${className}`]}`}><i />{children}</span>;
}

const filterFromParam = (value: string | null): IssueFilter => {
  if (value === "overdue" || value === "unassigned" || value === "assigned" || value === "closed") return value;
  return "active";
};

export default function IssuesPage() {
  const loading = useDemoLoading();
  const [activeFilter, setActiveFilter] = useState<IssueFilter>("active");
  const [siteFilter, setSiteFilter] = useState("All sites");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const [query, setQuery] = useState("");
  const [openMenu, setOpenMenu] = useState<"site" | "priority" | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setActiveFilter(filterFromParam(params.get("filter")));
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && menuRef.current?.contains(event.target)) return;
      setOpenMenu(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openMenu]);

  const visibleIssues = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return issues.filter((issue) => {
      const matchesFilter = activeFilter === "active"
        ? issue.status !== "Resolved"
        : activeFilter === "overdue"
          ? issue.due.startsWith("Overdue")
          : activeFilter === "unassigned"
            ? issue.assignee === "Unassigned"
            : activeFilter === "assigned"
              ? issue.assignee !== "Unassigned" && issue.status !== "Resolved"
              : issue.status === "Resolved";
      const matchesSite = siteFilter === "All sites" || issue.location.startsWith(siteFilter);
      const matchesPriority = priorityFilter === "All priorities" || issue.priority === priorityFilter;
      const matchesQuery = !normalizedQuery || [issue.id, issue.title, issue.location, issue.assignee, issue.status].some((value) => value.toLowerCase().includes(normalizedQuery));
      return matchesFilter && matchesSite && matchesPriority && matchesQuery;
    });
  }, [activeFilter, priorityFilter, query, siteFilter]);

  const renderSelect = (kind: "site" | "priority", value: string, options: string[], onChange: (next: string) => void) => <div className={styles.selectWrap} ref={openMenu === kind ? menuRef : undefined}>
    <button className={styles.selectButton} type="button" aria-haspopup="listbox" aria-expanded={openMenu === kind} onClick={() => setOpenMenu((current) => current === kind ? null : kind)}>{value}<Icon name="chevron-down" size={16} /></button>
    {openMenu === kind ? <div className={styles.selectMenu} role="listbox">{options.map((option) => <button key={option} type="button" role="option" aria-selected={option === value} onClick={() => { onChange(option); setOpenMenu(null); }}>{option}</button>)}</div> : null}
  </div>;

  return <main className={shell.page}>
    <aside className={shell.sidebar}>
      <Link className={shell.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
      <button className={shell.workspaceSwitcher} type="button"><span className={shell.workspaceAvatar}>BC</span><span className={shell.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
      <div className={shell.navGroup}><span className={shell.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Issues"} />)}</div>
      <div className={shell.navGroup}><span className={shell.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
      <div className={shell.sidebarSpacer} />
      <div className={shell.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button"><Icon name="message" size={16} />Give feedback</button></div>
      <div className={shell.userRow}><span className={shell.userAvatar}>AO</span><span className={shell.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><Link className={shell.logout} href="/login" aria-label="Log out"><Icon name="logout" size={18} /></Link></div>
    </aside>
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Issues</p><label className={shell.search}><Icon name="search" size={17} /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><Icon name="bell" size={18} /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="issues" /> : <>
          <header className={styles.mobileIssuesHeader}>
            <span className={styles.mobileHeaderSpacer} aria-hidden="true" />
            <h1>Issues</h1>
            <button type="button" aria-label="More issue options"><Icon name="more" size={20} /></button>
          </header>

          <div className={styles.pageHeader}><div><h1>Issues &amp; corrective actions</h1><p>Track problems from report to verified fix.</p></div><div className={styles.headerActions}><button className={styles.exportButton} type="button"><Icon name="export" size={18} />Export</button><button className={styles.reportButton} type="button"><Icon name="plus" size={18} />Report issue</button></div></div>
          <div className={styles.summaryGrid}>{statusSummary.map((item) => <article className={styles.summaryCard} key={item.label}><span className={`${styles.statusSummary} ${styles[`summary${item.tone[0].toUpperCase()}${item.tone.slice(1)}`]}`}><i />{item.label}</span><strong>{item.value}</strong></article>)}</div>

          <section className={styles.mobilePeriodSection} aria-label="Last 30 days">
            <h2 className={styles.mobilePeriodTitle}>Last 30 days</h2>
            <div className={styles.mobilePeriodGrid}>
              {mobilePeriodStats.map((stat) => (
                <article className={styles.mobilePeriodCard} key={stat.label}>
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                  <small>{stat.note}</small>
                </article>
              ))}
            </div>
          </section>

          <div className={styles.mobileFilterChips}>
            <button className={`${styles.mobileFilterChip} ${activeFilter === "active" ? styles.mobileFilterChipActive : ""}`} type="button" onClick={() => setActiveFilter("active")}>Active · 7</button>
            <button className={`${styles.mobileFilterChip} ${activeFilter === "overdue" ? styles.mobileFilterChipActive : ""}`} type="button" onClick={() => setActiveFilter("overdue")}>Overdue · 2</button>
            <button className={`${styles.mobileFilterChip} ${activeFilter === "unassigned" ? styles.mobileFilterChipActive : ""}`} type="button" onClick={() => setActiveFilter("unassigned")}>Unassigned · 2</button>
            <button className={`${styles.mobileFilterChip} ${activeFilter === "closed" ? styles.mobileFilterChipActive : ""}`} type="button" onClick={() => setActiveFilter("closed")}>Closed</button>
          </div>

          <div className={styles.filtersRow}>
            <div className={styles.filterChips}>
              <button className={`${styles.filterChip} ${activeFilter === "active" ? styles.filterChipActive : ""}`} type="button" onClick={() => setActiveFilter("active")}>Active · 7</button>
              <button className={`${styles.filterChip} ${activeFilter === "overdue" ? styles.filterChipActive : ""}`} type="button" onClick={() => setActiveFilter("overdue")}>Overdue · 2</button>
              <button className={`${styles.filterChip} ${activeFilter === "assigned" ? styles.filterChipActive : ""}`} type="button" onClick={() => setActiveFilter("assigned")}>Assigned to me · 3</button>
              <button className={`${styles.filterChip} ${activeFilter === "closed" ? styles.filterChipActive : ""}`} type="button" onClick={() => setActiveFilter("closed")}>Closed</button>
            </div>
            <span className={styles.filterSpacer} />
            {renderSelect("site", siteFilter, siteOptions, setSiteFilter)}
            {renderSelect("priority", priorityFilter, priorityOptions, setPriorityFilter)}
            <label className={styles.tableSearch}><Icon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search issues" aria-label="Search issues" /></label>
          </div>

          <section className={styles.issueTable}>
            <div className={`${styles.issueTableRow} ${styles.issueTableHeader}`}>
              <span className={styles.idCell}>ID</span>
              <span className={styles.issueCell}>Issue</span>
              <span className={styles.priorityCell}>Priority</span>
              <span className={styles.assigneeCell}>Assigned to</span>
              <span className={styles.dueCell}>Due</span>
              <span className={styles.statusCell}>Status</span>
              <span className={styles.ageCell}>Age</span>
            </div>
            {visibleIssues.map((issue) => (
              <Link className={styles.issueTableRow} href={`/admin/issues/${issue.id}`} key={issue.id}>
                <span className={styles.idCell}>{issue.id}</span>
                <span className={styles.issueCell}><span className={styles.issueCopy}><strong>{issue.title}</strong><small>{issue.location}</small></span></span>
                <span className={styles.priorityCell}><Badge tone={`priority-${issue.priority.toLowerCase()}`}>{issue.priority}</Badge></span>
                <span className={styles.assigneeCell}>{issue.assignee === "Unassigned" ? <span className={styles.unassigned}>{issue.assignee}</span> : <span className={styles.assignee}><span className={styles.avatar}>{issue.initials}</span>{issue.assignee}</span>}</span>
                <span className={`${styles.dueCell} ${issue.due.startsWith("Overdue") ? styles.overdue : ""}`}>{issue.due}</span>
                <span className={styles.statusCell}><Badge tone={`status-${statusTone(issue.status)}`}>{issue.status}</Badge></span>
                <span className={styles.ageCell}>{issue.age}</span>
              </Link>
            ))}
            {visibleIssues.length === 0 ? <div className={styles.emptyState}>No issues match these filters.</div> : null}
          </section>

          <div className={styles.mobileIssueList}>
            {visibleIssues.map((issue) => (
              <Link className={styles.mobileIssueCard} href={`/admin/issues/${issue.id}`} key={`mobile-${issue.id}`}>
                <div className={styles.mobileIssueMeta}>
                  <span className={styles.mobileIssueId}>{issue.id}</span>
                  <Badge tone={`priority-${issue.priority.toLowerCase()}`}>{issue.priority}</Badge>
                  <Badge tone={`status-${statusTone(issue.status)}`}>{issue.status}</Badge>
                </div>
                <div className={styles.mobileIssueCopy}>
                  <strong>{issue.title}</strong>
                  <small>{issue.location}</small>
                </div>
                <div className={styles.mobileIssueFooter}>
                  {issue.assignee === "Unassigned" ? (
                    <span className={styles.mobileUnassigned}><Icon name="unassigned" size={16} />Unassigned</span>
                  ) : (
                    <span className={styles.mobileAssignee}><span className={styles.avatar}>{issue.initials}</span>{issue.shortName ?? issue.assignee}</span>
                  )}
                  <span className={`${styles.mobileDue} ${issue.mobileDue.startsWith("Overdue") ? styles.overdue : ""}`}>{issue.mobileDue}</span>
                </div>
              </Link>
            ))}
            {visibleIssues.length === 0 ? <div className={styles.emptyState}>No issues match these filters.</div> : null}
          </div>
        </>}
      </div>
    </section>
    <MobileFooter active="issues" />
  </main>;
}
