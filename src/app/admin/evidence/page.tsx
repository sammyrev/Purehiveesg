/* eslint-disable @next/next/no-img-element -- local dashboard assets are used for evidence thumbnails and icons. */
"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "chevron-down" | "clipboard" | "contract" | "file" | "filter" | "grid" | "logout" | "message" | "more" | "settings" | "sites" | "team";
type EvidenceStatus = "pending" | "verified" | "rejected";
type EvidenceFilter = "all" | EvidenceStatus | "not-mapped";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  filter: <path d="M4 6h16M7 12h10m-7 6h4" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <><circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" /></>,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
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
  { label: "Team & roles", icon: "team" as IconName },
  { label: "Settings", icon: "settings" as IconName },
];

const evidenceRows = [
  { id: "ev-20481", title: "Washroom inspection — L2", site: "Canary Wharf Tower", location: "Today 08:42", person: "Joseph Bello", initials: "JB", submitted: "Today 08:42", mapped: "Daily washroom inspection", status: "pending" as EvidenceStatus, photoSrc: "/assets/dashboard/review-washroom.png" },
  { id: "ev-20482", title: "Spill cleared — lobby", site: "One Riverside", location: "Today 07:15", person: "Grace Kowalski", initials: "GK", submitted: "Today 07:15", mapped: "Reactive cleaning", status: "pending" as EvidenceStatus, photoSrc: "/assets/dashboard/review-lobby.png" },
  { id: "ev-20483", title: "Kitchen deep clean — L6", site: "Canary Wharf Tower", location: "Fri 16:20", person: "Grace Kowalski", initials: "GK", submitted: "Fri 16:20", mapped: "Not mapped", status: "pending" as EvidenceStatus, photoSrc: "/assets/dashboard/review-lobby.png" },
  { id: "ev-20484", title: "Bins emptied — Block C", site: "Elm Court Housing", location: "Fri 15:02", person: "Marcus Reid", initials: "MR", submitted: "Fri 15:02", mapped: "Daily waste removal", status: "verified" as EvidenceStatus, photoSrc: "/assets/dashboard/review-waste-station.png" },
  { id: "ev-20485", title: "Glass partitions polished", site: "Kingsway Offices", location: "Thu 11:30", person: "Grace Kowalski", initials: "GK", submitted: "Thu 11:30", mapped: "Not mapped", status: "verified" as EvidenceStatus, photoSrc: "/assets/dashboard/review-lobby.png" },
  { id: "ev-20486", title: "Floor cleaning — L1–4", site: "Canary Wharf Tower", location: "Today 07:30", person: "Grace Kowalski", initials: "GK", submitted: "Today 07:30", mapped: "Daily floor cleaning", status: "verified" as EvidenceStatus, photoSrc: "/assets/dashboard/review-lobby.png" },
];

const scopeFilters = ["All sites", "All contracts", "All operatives", "This week"];
const statusFilters: Array<{ key: EvidenceFilter; label: string }> = [
  { key: "pending", label: "Pending · 18" },
  { key: "rejected", label: "Rejected · 2" },
  { key: "not-mapped", label: "Not mapped · 3" },
];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${styles.navItem} ${active ? styles.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${styles.navItem} ${active ? styles.navItemActive : ""}`} type="button">{content}</button>;
}

function EvidenceBadge({ type, children }: { type: "mapped" | EvidenceStatus | "not-mapped"; children: ReactNode }) {
  const icon = type === "mapped" ? "evidence-tag-dot.svg" : type === "verified" ? "dot-active.svg" : type === "pending" ? "pending-dot.svg" : type === "rejected" ? "rejected-dot.svg" : "neutral-dot.svg";
  const className = type === "not-mapped" ? styles.badgeNotMapped : type === "mapped" ? styles.badgeMapped : styles[`badge${type[0].toUpperCase()}${type.slice(1)}`];
  return <span className={`${styles.badge} ${className}`}><img src={`/assets/site-detail/${icon}`} alt="" />{children}</span>;
}

export default function EvidencePage() {
  const loading = useDemoLoading();
  const [activeFilter, setActiveFilter] = useState<EvidenceFilter>("all");
  const [scopeFilter, setScopeFilter] = useState("All sites");
  const [query, setQuery] = useState("");

  const visibleRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return evidenceRows.filter((row) => {
      const matchesFilter = activeFilter === "all" || row.status === activeFilter || (activeFilter === "not-mapped" && row.mapped === "Not mapped");
      const matchesQuery = !normalizedQuery || [row.title, row.site, row.location, row.person, row.mapped].some((value) => value.toLowerCase().includes(normalizedQuery));
      return matchesFilter && matchesQuery;
    });
  }, [activeFilter, query]);
  const mobileRows = visibleRows.slice(0, 5);

  return <main className={styles.page}>
    <aside className={styles.sidebar}>
      <Link className={styles.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
      <button className={styles.workspaceSwitcher} type="button"><span className={styles.workspaceAvatar}>BC</span><span className={styles.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
      <div className={styles.navGroup}><span className={styles.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Evidence"} />)}</div>
      <div className={styles.navGroup}><span className={styles.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
      <div className={styles.sidebarSpacer} />
      <div className={styles.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button"><Icon name="message" size={16} />Give feedback</button></div>
      <div className={styles.userRow}><span className={styles.userAvatar}>AO</span><span className={styles.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><Link className={styles.logout} href="/login" aria-label="Log out"><Icon name="logout" size={18} /></Link></div>
    </aside>

    <section className={styles.main}>
      <header className={styles.topbar}><p className={styles.breadcrumb}>Evidence</p><label className={styles.globalSearch}><img src="/assets/site-detail/search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={styles.notification} type="button" aria-label="Notifications"><img src="/assets/site-detail/bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="evidence" /> : <>
          <header className={styles.mobileEvidenceHeader}><h1>Evidence</h1><button type="button" aria-label="More evidence options"><Icon name="more" size={20} /></button></header>
          <div className={styles.pageHeader}><div><h1>Evidence</h1><p>Every record across all 12 sites.</p></div><button className={styles.exportButton} type="button"><img src="/assets/site-detail/export.svg" alt="" />Export CSV</button></div>

          <div className={styles.mobileSearch}><label><img src="/assets/site-detail/search.svg" alt="" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records" aria-label="Search records" /><button type="button" aria-label="Filter evidence"><Icon name="filter" size={18} /></button></label></div>

          <div className={styles.filterToolbar}>
            <div className={styles.scopeFilters}>{scopeFilters.map((filter) => <button className={`${styles.scopeFilter} ${scopeFilter === filter ? styles.scopeFilterActive : ""}`} key={filter} type="button" onClick={() => setScopeFilter(filter)}>{filter}<Icon name="chevron-down" size={14} /></button>)}</div>
            <div className={styles.statusFilters}>{statusFilters.map((filter) => <button className={`${styles.statusFilter} ${activeFilter === filter.key ? styles.statusFilterActive : ""}`} key={filter.key} type="button" onClick={() => setActiveFilter(filter.key)}>{filter.label}</button>)}</div>
          </div>

          <div className={styles.mobileFilterChips}><button className={`${styles.mobileFilterChip} ${activeFilter === "all" ? styles.mobileFilterChipActive : ""}`} type="button" onClick={() => setActiveFilter("all")}>All</button>{statusFilters.map((filter) => <button className={`${styles.mobileFilterChip} ${activeFilter === filter.key ? styles.mobileFilterChipActive : ""}`} key={filter.key} type="button" onClick={() => setActiveFilter(filter.key)}>{filter.key === "pending" ? "Pending 18" : filter.key === "rejected" ? "Rejected 2" : "Not mapped 3"}</button>)}</div>

          <section className={styles.tableCard}><div className={styles.tableHeader}><span>Record</span><span>Operative</span><span>Submitted</span><span>Mapped to</span><span>Status</span></div>{visibleRows.map((row) => <Link className={styles.tableRow} href={`/admin/evidence/${row.id}`} key={row.id}><span className={styles.recordCell}><span className={styles.photoPlaceholder}><img src={row.photoSrc} alt={`${row.title} evidence`} /></span><span><strong>{row.title}</strong><small>{row.site} · {row.location}</small></span></span><span className={styles.personCell}><span className={styles.avatar}>{row.initials}</span>{row.person}</span><span className={styles.submittedCell}>{row.submitted}</span><span className={styles.mappedCell}><EvidenceBadge type={row.mapped === "Not mapped" ? "not-mapped" : "mapped"}>{row.mapped}</EvidenceBadge></span><span className={styles.statusCell}><EvidenceBadge type={row.status}>{row.status[0].toUpperCase() + row.status.slice(1)}</EvidenceBadge></span></Link>)}{visibleRows.length === 0 ? <div className={styles.emptyState}>No evidence matches your filters.</div> : null}</section>

          <div className={styles.mobileEvidenceList}>{mobileRows.map((row) => <Link className={styles.mobileEvidenceCard} href={`/admin/evidence/${row.id}`} key={`mobile-${row.id}`}><span className={styles.mobilePhoto}><img src={row.photoSrc} alt={`${row.title} evidence`} /></span><span className={styles.mobileEvidenceCopy}><strong>{row.title}</strong><small>{row.site} · {row.location}</small></span><EvidenceBadge type={row.status}>{row.status === "verified" ? "Verified" : row.status === "rejected" ? "Rejected" : "Pending"}</EvidenceBadge></Link>)}{mobileRows.length === 0 ? <div className={styles.emptyState}>No evidence matches your filters.</div> : null}</div>
        </>}
      </div>
    </section>

    <MobileFooter active="home" />
  </main>;
}
