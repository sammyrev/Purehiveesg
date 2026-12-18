/* eslint-disable @next/next/no-img-element -- The shell uses local Figma-exported assets. */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "@/app/admin/dashboard/page.module.css";
import { reportsRoot, type ReportRole } from "./reportRoutes";
import styles from "./ReportsList.module.css";

type IconName = "activity" | "alert" | "bell" | "calendar" | "chevron-down" | "contract" | "download" | "file" | "grid" | "logout" | "message" | "more" | "plus" | "settings" | "sites" | "team" | "clipboard";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  calendar: <path d="M5 4h14v16H5V4Zm3-2v4m8-4v4M5 9h14" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  download: <path d="M12 4v10m0 0 4-4m-4 4-4-4M5 17v3h14v-3" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <path d="M6 12h.01M12 12h.01M18 12h.01" />,
  plus: <path d="M12 5v14M5 12h14" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={shell.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

type ReportFilter = "all" | "generated" | "shared" | "drafts";
type ReportStatus = "Shared" | "Generated" | "Draft";
type ReportRow = { id: string; title: string; subtitle: string; mobileTitle: string; mobileMeta: string; sites: string; period: string; initials: string; created: string; status: ReportStatus; filter: Exclude<ReportFilter, "all"> };

const filters: Array<{ key: ReportFilter; label: string }> = [
  { key: "all", label: "All reports" },
  { key: "generated", label: "Generated" },
  { key: "shared", label: "Shared with client" },
  { key: "drafts", label: "Drafts" },
];

const dueSoon = [
  { title: "Clinical cleaning — Nov", client: "NHS Property Services", mobileMeta: "NHS PS · Due 15 Dec · 96% ready", due: "due 15 Dec", ready: "96%", tone: "urgent" },
  { title: "Office cleaning — Dec", client: "Meridian Facilities", mobileMeta: "Meridian · Due 31 Dec · 88% ready", due: "due 31 Dec", ready: "88%", tone: "normal" },
  { title: "School cleaning — Dec", client: "Lambeth Education", mobileMeta: "Lambeth · Due 31 Dec · 71% ready", due: "due 31 Dec", ready: "71%", tone: "normal" },
];

const reports: ReportRow[] = [
  { id: "meridian-nov", title: "Monthly evidence report — November", subtitle: "Office cleaning 2025–27 · Meridian", mobileTitle: "Monthly report — November", mobileMeta: "Meridian · Canary Wharf · 2 Dec", sites: "2 sites", period: "1–30 Nov 2025", initials: "AO", created: "2 Dec", status: "Shared", filter: "shared" },
  { id: "nhs-nov", title: "Monthly evidence report — November", subtitle: "Clinical cleaning · NHS PS", mobileTitle: "Monthly report — November", mobileMeta: "NHS PS · Harbour Medical · 1 Dec", sites: "1 site", period: "1–30 Nov 2025", initials: "AO", created: "1 Dec", status: "Generated", filter: "generated" },
  { id: "lambeth-nov", title: "Monthly evidence report — November", subtitle: "School cleaning · Lambeth", mobileTitle: "Monthly report — November", mobileMeta: "Lambeth · 1 Dec", sites: "3 sites", period: "1–30 Nov 2025", initials: "SM", created: "1 Dec", status: "Shared", filter: "shared" },
  { id: "corrective-q4", title: "Corrective actions summary — Q4", subtitle: "All contracts", mobileTitle: "Corrective actions — Q4", mobileMeta: "All contracts · 28 Nov", sites: "12 sites", period: "1 Oct–30 Nov", initials: "AO", created: "28 Nov", status: "Generated", filter: "generated" },
  { id: "weekly-snapshot", title: "Weekly snapshot — w/c 1 Dec", subtitle: "Office cleaning 2025–27 · Meridian", mobileTitle: "Weekly snapshot — w/c 1 Dec", mobileMeta: "Meridian · Today", sites: "Canary Wharf", period: "1–7 Dec 2025", initials: "TA", created: "Today", status: "Draft", filter: "drafts" },
];

export function ReportsList({ role = "admin" }: { role?: ReportRole }) {
  const reportsPath = reportsRoot(role);
  const loading = useDemoLoading();
  const [filter, setFilter] = useState<ReportFilter>("all");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const actionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && actionRef.current?.contains(event.target)) return;
      setOpenMenu(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openMenu]);

  const showNotice = (message: string) => {
    setNotice(message);
    setOpenMenu(null);
    window.setTimeout(() => setNotice(""), 2200);
  };

  const visibleReports = useMemo(() => filter === "all" ? reports : reports.filter((report) => report.filter === filter), [filter]);

  return <main className={shell.page}>
    <AdminSidebar role={role} />
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Reports</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="reports" /> : <>
          <header className={styles.mobileReportsHeader}><span aria-hidden="true" /><h1>Reports</h1><button type="button" aria-label="More report options"><Icon name="more" size={20} /></button></header>
          <div className={styles.pageHeader}><div><h1>Reports</h1><p>Client-ready evidence packs built from verified records.</p></div><Link className={styles.generateButton} href={`${reportsPath}/new`}><Icon name="plus" size={16} />Generate report</Link></div>
          <section className={styles.dueSoon}><span className={styles.sectionLabel}>Due soon</span><div className={styles.dueGrid}>{dueSoon.map((report) => <article className={`${styles.dueCard} ${report.tone === "urgent" ? styles.dueCardUrgent : ""}`} key={report.title}><span className={`${styles.dueIcon} ${report.tone === "urgent" ? styles.dueIconUrgent : ""}`}><Icon name="calendar" size={17} /></span><div className={styles.dueCopy}><strong>{report.title}</strong><small className={styles.desktopDueMeta}>{report.client} · {report.due}</small><small className={styles.mobileDueMeta}>{report.mobileMeta}</small></div><div className={styles.dueReady}><strong>{report.ready}</strong><small>ready</small></div><button className={styles.buildButton} type="button" onClick={() => showNotice(`Building ${report.title}.`)}>Build</button></article>)}</div></section>
          <div className={styles.filters}>{filters.map((item) => <button className={`${styles.filterChip} ${filter === item.key ? styles.filterChipActive : ""}`} type="button" key={item.key} onClick={() => setFilter(item.key)}>{item.label}</button>)}</div>
          {notice ? <div className={styles.notice} role="status">{notice}</div> : null}
          <section className={styles.reportsTable} aria-label="Reports history"><div className={styles.tableHeader}><span>Report</span><span>Sites</span><span>Period</span><span>Created</span><span>Status</span><span aria-hidden="true" /></div>{visibleReports.map((report) => <div className={styles.tableRow} key={report.id}><div className={styles.reportCell}><span className={styles.reportIcon}><Icon name="file" size={17} /></span><span><strong>{report.title}</strong><small>{report.subtitle}</small></span></div><span>{report.sites}</span><span>{report.period}</span><span className={styles.createdCell}><i>{report.initials}</i>{report.created}</span><span className={`${styles.statusBadge} ${report.status === "Shared" ? styles.statusShared : report.status === "Generated" ? styles.statusGenerated : styles.statusDraft}`}><i />{report.status}</span><div className={styles.rowActions} ref={openMenu === report.id ? actionRef : undefined}><button className={styles.pdfButton} type="button" onClick={() => showNotice(`Preparing PDF for ${report.title}.`)}><Icon name="download" size={15} />PDF</button><button className={styles.moreButton} type="button" aria-label={`Actions for ${report.title}`} aria-expanded={openMenu === report.id} onClick={() => setOpenMenu((current) => current === report.id ? null : report.id)}><Icon name="more" size={18} /></button>{openMenu === report.id ? <div className={styles.actionMenu} role="menu"><button type="button" onClick={() => showNotice(`Opening ${report.title}.`)}>Open report</button><button type="button" onClick={() => showNotice(`Duplicated ${report.title}.`)}>Duplicate</button><button type="button" onClick={() => showNotice(`Archived ${report.title}.`)}>Archive</button></div> : null}</div></div>)}{visibleReports.length === 0 ? <div className={styles.emptyState}>No reports match this filter.</div> : null}</section>
          <section className={styles.mobileReportsList} aria-label="Reports history">{visibleReports.map((report) => <article className={styles.mobileReportCard} key={`mobile-${report.id}`}><span className={styles.mobileReportIcon}><Icon name="file" size={16} /></span><span className={styles.mobileReportCopy}><strong>{report.mobileTitle}</strong><small>{report.mobileMeta}</small></span><span className={`${styles.statusBadge} ${report.status === "Shared" ? styles.statusShared : report.status === "Generated" ? styles.statusGenerated : styles.statusDraft}`}><i />{report.status}</span></article>)}{visibleReports.length === 0 ? <div className={styles.emptyState}>No reports match this filter.</div> : null}</section>
        </>}
      </div>
    </section>
    <Link className={styles.mobileGenerateButton} href={`${reportsPath}/new`}><Icon name="plus" size={15} />Generate report</Link>
    <MobileFooter role={role} />
  </main>;
}
