/* eslint-disable @next/next/no-img-element -- The app shell uses local Figma-exported SVG assets. */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "camera" | "check" | "chevron-down" | "chevron-left" | "clipboard" | "contract" | "download" | "file" | "grid" | "logout" | "message" | "search" | "settings" | "shield" | "sites" | "team" | "users" | "link" | "refresh";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  camera: <path d="M4 7h3l1.5-2h7L17 7h3v12H4V7Zm8 3.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m14 5-7 7 7 7" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  download: <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  search: <path d="m20 20-4.2-4.2M10.8 17a6.2 6.2 0 1 0 0-12.4 6.2 6.2 0 0 0 0 12.4Z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  shield: <path d="m12 3 7 3v5c0 4.7-2.8 8.3-7 10-4.2-1.7-7-5.3-7-10V6l7-3Zm-3 8 2 2 4-4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  users: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  link: <path d="M10 13a5 5 0 0 0 7.1.1l1.4-1.4a5 5 0 0 0-7.1-7.1L10.2 5.8m3.8 6.2a5 5 0 0 0-7.1-.1l-1.4 1.4a5 5 0 0 0 7.1 7.1l1.2-1.2" />,
  refresh: <path d="M20 11a8 8 0 0 0-14.7-4L4 9m0 0V4m0 5h5M4 13a8 8 0 0 0 14.7 4L20 15m0 0v5m0-5h-5" />,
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
  { label: "Reports", icon: "file" as IconName, href: "/admin/reports" },
];
const workspaceNav = [
  { label: "Audit history", icon: "activity" as IconName, href: "/admin/audit-history" },
  { label: "Team & roles", icon: "team" as IconName, href: "/admin/team" },
  { label: "Settings", icon: "settings" as IconName },
];

type AuditIcon = "file" | "check" | "users" | "camera" | "alert" | "link" | "refresh" | "shield";
type AuditTone = "neutral" | "success" | "brand" | "danger" | "accent" | "warning";
type AuditRow = { day: string; time: string; initials: string; user: string; action: string; record: string; details: string; mobileMeta: string; source: string; icon: AuditIcon; tone: AuditTone };

const auditRows: AuditRow[] = [
  { day: "Today", time: "09:14", initials: "AO", user: "Adaeze Okafor", action: "Generated report", record: "RPT-2511-014", details: "Monthly · Meridian · Canary Wharf", mobileMeta: "RPT-2511-014 · 09:14", source: "Web", icon: "file", tone: "neutral" },
  { day: "Today", time: "08:58", initials: "TA", user: "Tunde Adeyemi", action: "Verified evidence", record: "EV-20431", details: "Status: Pending → Verified", mobileMeta: "EV-20431 · Pending → Verified · 08:58", source: "Web", icon: "check", tone: "success" },
  { day: "Today", time: "08:51", initials: "TA", user: "Tunde Adeyemi", action: "Assigned issue", record: "IS-0317", details: "Assignee: — → Joseph Bello · due 14:00", mobileMeta: "IS-0317 → Joseph B. · 08:51", source: "Mobile", icon: "users", tone: "brand" },
  { day: "Today", time: "08:42", initials: "JB", user: "Joseph Bello", action: "Submitted evidence", record: "EV-20481", details: "Washroom inspection · 4 photos · GPS ✓", mobileMeta: "EV-20481 · 4 photos · GPS ✓ · 08:42", source: "Mobile", icon: "camera", tone: "brand" },
  { day: "Today", time: "08:40", initials: "JB", user: "Joseph Bello", action: "Reported issue", record: "IS-0317", details: "Damaged washroom tap · High", mobileMeta: "IS-0317 · High · 08:40", source: "Mobile", icon: "alert", tone: "danger" },
  { day: "Yesterday", time: "17:22", initials: "AO", user: "Adaeze Okafor", action: "Mapped evidence", record: "EV-20402 → 2.2", details: "Manual link to Daily floor cleaning", mobileMeta: "EV-20402 → 2.2 · 17:22", source: "Web", icon: "link", tone: "accent" },
  { day: "Yesterday", time: "16:05", initials: "SM", user: "Sarah Mensah", action: "Rejected evidence", record: "EV-20376", details: "Reason: Photo too dark", mobileMeta: "EV-20376 · Photo too dark · 16:05", source: "Web", icon: "refresh", tone: "warning" },
  { day: "5 Dec", time: "13:40", initials: "AO", user: "Adaeze Okafor", action: "Changed role", record: "Marcus Reid", details: "Role: Operative → Operative (+ St Anne's)", mobileMeta: "Marcus Reid · Role changed · 13:40", source: "Web", icon: "shield", tone: "neutral" },
];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function FilterDropdown({ label, value, options, open, onToggle, onSelect }: { label: string; value: string; options: string[]; open: boolean; onToggle: () => void; onSelect: (option: string) => void }) {
  return <div className={styles.filterWrap}>
    <button className={styles.filterButton} type="button" aria-haspopup="listbox" aria-expanded={open} onClick={onToggle}><span>{value || label}</span><Icon name="chevron-down" size={16} /></button>
    {open ? <div className={styles.filterMenu} role="listbox" aria-label={label}>{options.map((option) => <button key={option} className={option === value ? styles.filterOptionSelected : ""} type="button" role="option" aria-selected={option === value} onClick={() => onSelect(option)}>{option}</button>)}</div> : null}
  </div>;
}

function AuditIconBadge({ icon, tone }: { icon: AuditIcon; tone: AuditTone }) {
  const toneClass = `tone${tone.charAt(0).toUpperCase()}${tone.slice(1)}`;
  return <span className={`${styles.auditIcon} ${styles[toneClass]}`}><Icon name={icon} size={12} /></span>;
}

export default function AuditHistoryPage() {
  const loading = useDemoLoading();
  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const [userFilter, setUserFilter] = useState("All users");
  const [actionFilter, setActionFilter] = useState("All actions");
  const [siteFilter, setSiteFilter] = useState("All sites");
  const [periodFilter, setPeriodFilter] = useState("Last 7 days");
  const [mobileCategory, setMobileCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const filterRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openFilter) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && filterRootRef.current?.contains(event.target)) return;
      setOpenFilter(null);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [openFilter]);

  const filteredRows = useMemo(() => auditRows.filter((row) => {
    const search = query.trim().toLowerCase();
    const matchesUser = userFilter === "All users" || row.user === userFilter;
    const matchesAction = actionFilter === "All actions" || row.action === actionFilter;
    const matchesSearch = !search || [row.day, row.time, row.user, row.action, row.record, row.details, row.source].some((value) => value.toLowerCase().includes(search));
    const matchesCategory = mobileCategory === "All" || (mobileCategory === "Evidence" && row.action.toLowerCase().includes("evidence")) || (mobileCategory === "Issues" && row.action.toLowerCase().includes("issue")) || (mobileCategory === "Reports" && row.action.toLowerCase().includes("report")) || (mobileCategory === "Users" && row.action === "Changed role");
    return matchesUser && matchesAction && matchesSearch && matchesCategory && (siteFilter === "All sites" || row.details.includes(siteFilter));
  }), [actionFilter, mobileCategory, query, siteFilter, userFilter]);

  const selectFilter = (filter: string, value: string) => {
    if (filter === "user") setUserFilter(value);
    if (filter === "action") setActionFilter(value);
    if (filter === "site") setSiteFilter(value);
    if (filter === "period") setPeriodFilter(value);
    setOpenFilter(null);
  };

  return <main className={shell.page}>
    <aside className={shell.sidebar}>
      <Link className={shell.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
      <button className={shell.workspaceSwitcher} type="button"><span className={shell.workspaceAvatar}>BC</span><span className={shell.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
      <div className={shell.navGroup}><span className={shell.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
      <div className={shell.navGroup}><span className={shell.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Audit history"} />)}</div>
      <div className={shell.sidebarSpacer} />
      <div className={shell.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button"><Icon name="message" size={16} />Give feedback</button></div>
      <div className={shell.userRow}><span className={shell.userAvatar}>AO</span><span className={shell.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><Link className={shell.logout} href="/login" aria-label="Log out"><Icon name="logout" size={18} /></Link></div>
    </aside>
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Workspace / Audit history</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="auditHistory" /> : <>
          <header className={styles.mobileAuditHeader}><button type="button" aria-label="Back to dashboard" onClick={() => window.history.back()}><Icon name="chevron-left" size={18} /></button><h1>Audit history</h1><button type="button" aria-label="More audit history options">…</button></header>
          <div className={styles.pageHeader}><div><h1>Audit history</h1><p>Every action in Brightway Cleaning&apos;s workspace, in order.</p></div><button className={styles.exportButton} type="button" onClick={() => setNotice("Auditor export started.")}><Icon name="download" size={18} />Export for auditor</button></div>
          <div className={styles.infoAlert}><Icon name="shield" size={20} /><div><strong><span className={styles.desktopCopy}>Tamper-evident log</span><span className={styles.mobileCopy}>Tamper-evident — entries can&apos;t be edited or deleted.</span></strong><p>Entries can&apos;t be edited or deleted — not even by admins. Evidence, issues, reports and permission changes are all recorded.</p></div></div>
          <div className={styles.mobileAuditFilters}>{["All", "Evidence", "Issues", "Reports", "Users"].map((category) => <button className={mobileCategory === category ? styles.mobileAuditFilterActive : ""} type="button" key={category} onClick={() => setMobileCategory(category)}>{category}</button>)}</div>
          <div className={styles.toolbar} ref={filterRootRef}>
            <FilterDropdown label="Users" value={userFilter} options={["All users", "Adaeze Okafor", "Tunde Adeyemi", "Joseph Bello", "Sarah Mensah"]} open={openFilter === "user"} onToggle={() => setOpenFilter(openFilter === "user" ? null : "user")} onSelect={(value) => selectFilter("user", value)} />
            <FilterDropdown label="Actions" value={actionFilter} options={["All actions", "Generated report", "Verified evidence", "Assigned issue", "Submitted evidence", "Reported issue", "Mapped evidence", "Rejected evidence", "Changed role"]} open={openFilter === "action"} onToggle={() => setOpenFilter(openFilter === "action" ? null : "action")} onSelect={(value) => selectFilter("action", value)} />
            <FilterDropdown label="Sites" value={siteFilter} options={["All sites", "Canary Wharf", "Meridian", "St Anne's"]} open={openFilter === "site"} onToggle={() => setOpenFilter(openFilter === "site" ? null : "site")} onSelect={(value) => selectFilter("site", value)} />
            <FilterDropdown label="Period" value={periodFilter} options={["Last 7 days", "Last 30 days", "This quarter"]} open={openFilter === "period"} onToggle={() => setOpenFilter(openFilter === "period" ? null : "period")} onSelect={(value) => selectFilter("period", value)} />
            <label className={styles.auditSearch}><Icon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search record ID or keyword" aria-label="Search record ID or keyword" /></label>
          </div>
          <section className={styles.auditTable} aria-label="Audit records">
            <div className={styles.auditHeader} role="row"><span>When</span><span>User</span><span>Action</span><span>Record</span><span>Details</span><span>Source</span></div>
            {filteredRows.map((row) => <div className={styles.auditRow} role="row" key={`${row.time}-${row.record}`}>
              <span className={styles.whenCell}><strong>{row.day}</strong><small>{row.time}</small></span>
              <span className={styles.userCell}><span className={styles.avatar}>{row.initials}</span>{row.user}</span>
              <span className={styles.actionCell}><AuditIconBadge icon={row.icon} tone={row.tone} /><strong>{row.action}</strong></span>
              <a className={styles.recordCell} href={row.record.startsWith("IS-") ? `/admin/issues/${row.record}` : row.record.startsWith("RPT-") ? "/admin/reports" : "/admin/sites/canary-wharf-tower/evidence"}>{row.record}</a>
              <span className={styles.detailsCell}>{row.details}</span>
              <span className={styles.sourceCell}>{row.source}</span>
            </div>)}
            {filteredRows.length === 0 ? <p className={styles.emptyState}>No audit records match your filters.</p> : null}
          </section>
          <div className={styles.mobileAuditFeed} aria-label="Recent audit records"><span className={styles.mobileAuditGroup}>Today</span>{filteredRows.slice(0, 5).map((row) => <article className={styles.mobileAuditCard} key={`mobile-${row.time}-${row.record}`}><span className={styles.avatar}>{row.initials}</span><span><strong>{row.user.split(" ")[0]} {row.user.split(" ")[1]?.[0]}. {row.action.toLowerCase()}</strong><small>{row.mobileMeta}</small></span></article>)}{filteredRows.length === 0 ? <p className={styles.emptyState}>No audit records match your filters.</p> : null}</div>
          {notice ? <p className={styles.notice} role="status">{notice}</p> : null}
        </>}
      </div>
    </section>
    <MobileFooter active="more" />
  </main>;
}
