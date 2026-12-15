/* eslint-disable @next/next/no-img-element -- The shell uses local Figma-exported assets. */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "building" | "calendar" | "check" | "chevron-down" | "clipboard" | "contract" | "file" | "grid" | "link" | "logout" | "message" | "more" | "search" | "settings" | "sites" | "team" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  building: <path d="M5 21V5l7-3 7 3v16M8 8h1m3 0h1m3 0h1M8 12h1m3 0h1m3 0h1M8 16h1m3 0h1m3 0h1M10 21v-3h4v3" />,
  calendar: <path d="M5 4h14v16H5V4Zm3-2v4m8-4v4M5 9h14" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  link: <path d="m9 15-1 1a4 4 0 0 1-6-6l3-3a4 4 0 0 1 6 0m4 3 1-1a4 4 0 0 1 6 6l-3 3a4 4 0 0 1-6 0m-5-4 8-8" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <path d="M6 12h.01M12 12h.01M18 12h.01" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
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

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

type FilterKey = "all" | "meridian" | "lambeth" | "islington" | "nhs";
type GapRow = { id: string; requirement: string; contract: string; site: string; missing: string; gap: string; due: string; filter: Exclude<FilterKey, "all">; dueTone?: "urgent" };

const filters: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "All · 9" },
  { key: "meridian", label: "Meridian · 3" },
  { key: "lambeth", label: "Lambeth · 4" },
  { key: "islington", label: "Islington · 1" },
  { key: "nhs", label: "NHS PS · 1" },
];

const gaps: GapRow[] = [
  { id: "daily-washroom", requirement: "Daily washroom inspection", contract: "Office cleaning 2025–27", site: "Canary Wharf Tower", missing: "Wed 3 Dec", gap: "1 day", due: "31 Dec", filter: "meridian" },
  { id: "kitchen-wipe", requirement: "Kitchen wipe-down", contract: "Office cleaning 2025–27", site: "Canary Wharf Tower", missing: "Fri 5 Dec", gap: "1 day", due: "31 Dec", filter: "meridian" },
  { id: "weekly-kitchen", requirement: "Weekly deep clean — kitchens", contract: "Office cleaning 2025–27", site: "Canary Wharf Tower", missing: "Week 1 Dec", gap: "1 visit", due: "31 Dec", filter: "meridian" },
  { id: "toilet-checks", requirement: "Daily toilet checks — pupil blocks", contract: "School cleaning — Lambeth", site: "St Anne's School", missing: "2, 3, 4 Dec", gap: "3 days", due: "31 Dec", filter: "lambeth" },
  { id: "school-kitchen", requirement: "Weekly kitchen deep clean", contract: "School cleaning — Lambeth", site: "St Anne's School", missing: "Week 1 Dec", gap: "1 visit", due: "31 Dec", filter: "lambeth" },
  { id: "carpet-extraction", requirement: "Monthly carpet extraction", contract: "Residential common areas", site: "Elm Court Housing", missing: "December", gap: "1 visit", due: "31 Dec", filter: "islington" },
  { id: "waste-removal", requirement: "Daily waste removal log", contract: "Clinical cleaning", site: "Harbour Medical Centre", missing: "Sat 6 Dec", gap: "1 day", due: "15 Dec", filter: "nhs", dueTone: "urgent" },
];

const closeOptions: Array<{ title: string; copy: string; icon: IconName; message: string }> = [
  { title: "Link existing evidence", copy: "Use a record that was captured but not mapped.", icon: "link", message: "Choose existing evidence to link to this gap." },
  { title: "Request from site", copy: "Notifies the supervisor and operative on that site.", icon: "message", message: "Request sent to the supervisor and operative." },
  { title: "Mark not required", copy: "e.g. site closed, client cancelled — a reason is required and shown in the report.", icon: "x", message: "A reason is required before this gap can be marked not required." },
];

export default function MissingEvidencePage() {
  const loading = useDemoLoading();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [dateOpen, setDateOpen] = useState(false);
  const [dateRange, setDateRange] = useState("This month");
  const [openAction, setOpenAction] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const dateRef = useRef<HTMLDivElement | null>(null);
  const actionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!dateOpen && !openAction) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && (dateRef.current?.contains(event.target) || actionRef.current?.contains(event.target))) return;
      setDateOpen(false);
      setOpenAction(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [dateOpen, openAction]);

  const showNotice = (message: string) => {
    setNotice(message);
    setOpenAction(null);
    window.setTimeout(() => setNotice(""), 2400);
  };

  const visibleGaps = useMemo(() => filter === "all" ? gaps : gaps.filter((gap) => gap.filter === filter), [filter]);

  return <main className={shell.page}>
    <aside className={shell.sidebar}>
      <Link className={shell.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
      <button className={shell.workspaceSwitcher} type="button"><span className={shell.workspaceAvatar}>BC</span><span className={shell.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
      <div className={shell.navGroup}><span className={shell.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Contracts"} />)}</div>
      <div className={shell.navGroup}><span className={shell.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
      <div className={shell.sidebarSpacer} />
      <div className={shell.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button"><Icon name="message" size={16} />Give feedback</button></div>
      <div className={shell.userRow}><span className={shell.userAvatar}>AO</span><span className={shell.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><Link className={shell.logout} href="/login" aria-label="Log out"><Icon name="logout" size={18} /></Link></div>
    </aside>
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Contracts / Missing evidence</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="missingEvidence" /> : <>
          <div className={styles.pageHeader}><div><h1>Missing evidence</h1><p>Requirements without enough verified evidence. Fix these before reports are sent.</p></div><button className={styles.requestAll} type="button" onClick={() => showNotice("Requests sent to all assigned supervisors.")}><Icon name="message" size={17} />Request all from supervisors</button></div>
          <div className={styles.warningBanner}><span className={styles.warningIcon}><Icon name="alert" size={18} /></span><div><strong>9 gaps across 4 contracts · next report due 15 Dec (NHS Property Services)</strong><p>Gaps left open will appear in the client report as “No evidence”, with your explanation if you add one.</p></div></div>
          <div className={styles.toolbar}><div className={styles.filterChips}>{filters.map((item) => <button className={`${styles.filterChip} ${filter === item.key ? styles.filterChipActive : ""}`} type="button" key={item.key} onClick={() => setFilter(item.key)}>{item.label}</button>)}</div><div className={styles.datePicker} ref={dateRef}><button className={styles.dateButton} type="button" aria-haspopup="listbox" aria-expanded={dateOpen} onClick={() => setDateOpen((current) => !current)}><Icon name="calendar" size={17} /><span>{dateRange}</span><Icon name="chevron-down" size={16} /></button>{dateOpen ? <div className={styles.dateMenu} role="listbox">{["This month", "Next 30 days", "All open gaps"].map((option) => <button type="button" role="option" aria-selected={dateRange === option} key={option} onClick={() => { setDateRange(option); setDateOpen(false); }}>{option}</button>)}</div> : null}</div></div>
          {notice ? <div className={styles.notice} role="status">{notice}</div> : null}
          <section className={styles.gapsTable} aria-label="Missing evidence requirements"><div className={styles.tableHeader}><span>Requirement</span><span>Site</span><span>Missing for</span><span>Gap</span><span>Report due</span><span aria-hidden="true" /></div>{visibleGaps.map((gap) => <div className={styles.tableRow} key={gap.id}><div className={styles.requirementCell}><strong>{gap.requirement}</strong><small>{gap.contract}</small></div><span className={styles.siteCell}>{gap.site}</span><span>{gap.missing}</span><span>{gap.gap}</span><span className={gap.dueTone === "urgent" ? styles.urgentDue : ""}>{gap.due}</span><div className={styles.rowActions} ref={openAction === gap.id ? actionRef : undefined}><button className={styles.linkAction} type="button" aria-label={`Link evidence for ${gap.requirement}`} onClick={() => showNotice(`Link evidence for ${gap.requirement}.`)}><Icon name="link" size={16} /></button><button className={styles.moreAction} type="button" aria-label={`Actions for ${gap.requirement}`} aria-expanded={openAction === gap.id} onClick={() => setOpenAction((current) => current === gap.id ? null : gap.id)}><Icon name="more" size={18} /></button>{openAction === gap.id ? <div className={styles.actionMenu} role="menu"><button type="button" onClick={() => showNotice(`Link evidence for ${gap.requirement}.`)}>Link existing evidence</button><button type="button" onClick={() => showNotice(`Request sent for ${gap.requirement}.`)}>Request from site</button><button type="button" onClick={() => showNotice(`Add a reason to mark ${gap.requirement} not required.`)}>Mark not required</button></div> : null}</div></div>)}</section>
          <section className={styles.closeCard}><div><h2>Ways to close a gap</h2><p>Every option is recorded in the audit history</p></div><div className={styles.closeGrid}>{closeOptions.map((option) => <button className={styles.closeOption} type="button" key={option.title} onClick={() => showNotice(option.message)}><span className={styles.closeIcon}><Icon name={option.icon} size={18} /></span><span><strong>{option.title}</strong><small>{option.copy}</small></span></button>)}</div></section>
        </>}
      </div>
    </section>
  </main>;
}
