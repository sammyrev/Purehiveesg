/* eslint-disable @next/next/no-img-element -- Figma-style interface icons are inline or local SVG assets. */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "calendar" | "check" | "chevron-down" | "clipboard" | "contract" | "export" | "file" | "grid" | "logout" | "message" | "refresh" | "search" | "settings" | "sites" | "team";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  calendar: <path d="M6 4v3m12-3v3M4 9h16M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  export: <path d="M12 4v10m-4-4 4 4 4-4M5 18v2h14v-2" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  refresh: <path d="M20 11a8 8 0 0 0-14-4L4 9m0 0V5m0 4h4M4 13a8 8 0 0 0 14 4l2-2m0 0v4m0-4h-4" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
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

const closedIssues = [
  { id: "IS-0315", title: "Paper towel dispenser jammed", location: "Harbour Medical · Ward 2", fixedBy: "Grace K.", fixedInitials: "GK", verifiedBy: "Tunde A.", verifiedInitials: "TA", closed: "7 Dec, 10:14", duration: "1h 40m" },
  { id: "IS-0312", title: "Overflowing bins — loading bay", location: "Canary Wharf Tower · B1", fixedBy: "Joseph B.", fixedInitials: "JB", verifiedBy: "Tunde A.", verifiedInitials: "TA", closed: "6 Dec, 16:02", duration: "3h 05m" },
  { id: "IS-0309", title: "Broken toilet seat — L4", location: "Kingsway Offices · L4", fixedBy: "Marcus R.", fixedInitials: "MR", verifiedBy: "Sarah M.", verifiedInitials: "SM", closed: "5 Dec, 12:30", duration: "22h 10m" },
  { id: "IS-0308", title: "Mould on shower tiles", location: "Elm Court Housing · Block A", fixedBy: "Grace K.", fixedInitials: "GK", verifiedBy: "Sarah M.", verifiedInitials: "SM", closed: "4 Dec, 15:45", duration: "2d 1h", durationWarning: true },
  { id: "IS-0305", title: "Chewing gum on entrance mat", location: "One Riverside · Entrance", fixedBy: "Marcus R.", fixedInitials: "MR", verifiedBy: "Tunde A.", verifiedInitials: "TA", closed: "3 Dec, 09:20", duration: "50m" },
];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function Person({ initials, name }: { initials: string; name: string }) {
  return <span className={styles.person}><span className={styles.avatar}>{initials}</span>{name}</span>;
}

export default function ClosedIssuesPage() {
  const loading = useDemoLoading();
  const [dateRange, setDateRange] = useState("Last 30 days");
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const dateRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!dateMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && dateRef.current?.contains(event.target)) return;
      setDateMenuOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [dateMenuOpen]);

  const visibleIssues = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return closedIssues;
    return closedIssues.filter((issue) => [issue.id, issue.title, issue.location, issue.fixedBy, issue.verifiedBy].some((value) => value.toLowerCase().includes(normalizedQuery)));
  }, [query]);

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
      <header className={shell.topbar}><p className={shell.breadcrumb}>Issues / Closed</p><label className={shell.search}><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><Icon name="bell" size={18} /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="issues" /> : <>
          <div className={styles.pageHeader}><div><h1>Closed issues</h1><p>Verified fixes — included in client evidence reports.</p></div><button className={styles.exportButton} type="button"><Icon name="export" size={18} />Export CSV</button></div>
          <div className={styles.filterRow}><div className={styles.filterChips}><Link className={styles.filterChip} href="/admin/issues">Active · 7</Link><button className={`${styles.filterChip} ${styles.filterChipActive}`} type="button">Closed · 46</button></div><span className={styles.filterSpacer} /><div className={styles.dateWrap} ref={dateRef}><button className={styles.dateButton} type="button" aria-haspopup="listbox" aria-expanded={dateMenuOpen} onClick={() => setDateMenuOpen((open) => !open)}><Icon name="calendar" size={16} />{dateRange}<Icon name="chevron-down" size={16} /></button>{dateMenuOpen ? <div className={styles.dateMenu} role="listbox">{["Last 7 days", "Last 30 days", "Last 90 days"].map((option) => <button key={option} type="button" role="option" aria-selected={dateRange === option} onClick={() => { setDateRange(option); setDateMenuOpen(false); }}>{option}</button>)}</div> : null}</div></div>
          <div className={styles.statsGrid}><article className={styles.statCard}><div className={styles.statLabel}><span className={styles.statIconTile}><Icon name="clipboard" size={20} /></span><span>Closed (30 days)</span></div><strong>46</strong><small>+8 vs previous</small></article><article className={styles.statCard}><div className={styles.statLabel}><span className={styles.statIconTile}><Icon name="calendar" size={20} /></span><span>Avg. time to resolve</span></div><strong>6h 12m</strong><small>Target &lt; 24h</small></article><article className={styles.statCard}><div className={styles.statLabel}><span className={styles.statIconTile}><Icon name="check" size={20} /></span><span>Closed within SLA</span></div><strong>93%</strong><small>43 of 46</small></article><article className={styles.statCard}><div className={styles.statLabel}><span className={styles.statIconTile}><Icon name="refresh" size={20} /></span><span>Reopened after review</span></div><strong>4</strong><small>9% rejection rate</small></article></div>
          <section className={styles.closedTable}><div className={`${styles.closedTableRow} ${styles.closedTableHeader}`}><span className={styles.idCell}>ID</span><span className={styles.issueCell}>Issue</span><span className={styles.personCell}>Fixed by</span><span className={styles.personCell}>Verified by</span><span className={styles.closedCell}>Closed</span><span className={styles.durationCell}>Time to resolve</span><span className={styles.statusCell} /> </div>{visibleIssues.map((issue) => <Link className={styles.closedTableRow} href={`/admin/issues/${issue.id}`} key={issue.id}><span className={styles.idCell}>{issue.id}</span><span className={styles.issueCell}><span className={styles.issueCopy}><strong>{issue.title}</strong><small>{issue.location}</small></span></span><span className={styles.personCell}><Person initials={issue.fixedInitials} name={issue.fixedBy} /></span><span className={styles.personCell}><Person initials={issue.verifiedInitials} name={issue.verifiedBy} /></span><span className={styles.closedCell}>{issue.closed}</span><span className={`${styles.durationCell} ${issue.durationWarning ? styles.durationWarning : ""}`}>{issue.duration}</span><span className={styles.statusCell}><span className={styles.resolvedBadge}><i />Resolved</span></span></Link>)}{visibleIssues.length === 0 ? <div className={styles.emptyState}>No closed issues match your search.</div> : null}</section>
        </>}
      </div>
    </section>
  </main>;
}
