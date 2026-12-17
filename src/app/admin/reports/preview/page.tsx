/* eslint-disable @next/next/no-img-element -- The app shell uses local Figma-exported SVG assets. */
"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "check-circle" | "chevron-down" | "chevron-left" | "chevron-right" | "clipboard" | "contract" | "copy" | "download" | "file" | "grid" | "logout" | "message" | "send" | "settings" | "sites" | "team" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  "check-circle": <path d="M20 11.5A8 8 0 1 1 17.4 6M20 5l-8 8-3-3" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m14 5-7 7 7 7" />,
  "chevron-right": <path d="m10 5 7 7-7 7" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  copy: <path d="M9 9h10v10H9V9ZM5 15H4V4h11v1" />,
  download: <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  send: <path d="m3 4 18 8-18 8 4-8-4-8Zm4 8h14" />,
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
  { label: "Reports", icon: "file" as IconName, href: "/admin/reports" },
];
const workspaceNav = [
  { label: "Audit history", icon: "activity" as IconName, href: "/admin/audit-history" },
  { label: "Team & roles", icon: "team" as IconName, href: "/admin/team" },
  { label: "Settings", icon: "settings" as IconName },
];

const contractRows = [
  ["2.1 Daily washroom inspection", "100% of days", "20/20", "Met"],
  ["2.2 Daily floor cleaning", "100% of days", "20/20", "Met"],
  ["3.1 Weekly deep clean — kitchens", "4 per month", "3/4", "1 gap"],
  ["4.1 Issues resolved < 24h", "≥ 95%", "100%", "Met"],
] as const;
const photoCaptions = [
  "2.1 · 4 Nov 08:52 · J. Bello ✓ T. Adeyemi",
  "2.1 · 11 Nov 09:03 · G. Kowalski ✓ T. Adeyemi",
  "3.1 · 14 Nov 16:20 · G. Kowalski ✓ T. Adeyemi",
  "IS-0281 after · 19 Nov · J. Bello ✓",
];
const sectionRows = [
  ["Summary & performance", "p. 1"],
  ["Operational activities", "p. 2"],
  ["Photographic evidence", "p. 4"],
  ["Corrective actions", "p. 9"],
  ["Supervisor approvals", "p. 11"],
  ["Missing evidence", "p. 13"],
  ["Audit appendix", "p. 14"],
] as const;

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function compactPeriod(from: string, to: string) {
  const fromParts = from.split(" ");
  const toParts = to.split(" ");
  if (fromParts.length === 3 && toParts.length === 3 && fromParts[1] === toParts[1] && fromParts[2] === toParts[2]) return `${fromParts[0]}–${toParts[0]} ${toParts[1]} ${toParts[2]}`;
  return `${from}–${to}`;
}

function PhotoPlaceholder({ caption }: { caption: string }) {
  return <div className={styles.reportPhoto}><div className={styles.reportPhotoTile}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8" cy="9" r="1.5" /><path d="m5 17 4-4 3 3 3-4 4 5" /></svg></div><p>{caption}</p></div>;
}

export default function ReportPreviewPage() {
  const loading = useDemoLoading();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [clientEmail, setClientEmail] = useState("facilities@meridianfm.co.uk");
  const [shareLinkEnabled, setShareLinkEnabled] = useState(true);
  const [selectedSite] = useState(() => typeof window === "undefined" ? "Canary Wharf Tower" : new URLSearchParams(window.location.search).get("site") ?? "Canary Wharf Tower");
  const [selectedContract] = useState(() => typeof window === "undefined" ? "Office cleaning 2025–27" : new URLSearchParams(window.location.search).get("contract") ?? "Office cleaning 2025–27");
  const [from] = useState(() => typeof window === "undefined" ? "1 Nov 2025" : new URLSearchParams(window.location.search).get("from") ?? "1 Nov 2025");
  const [to] = useState(() => typeof window === "undefined" ? "30 Nov 2025" : new URLSearchParams(window.location.search).get("to") ?? "30 Nov 2025");
  const period = compactPeriod(from, to);

  const editOptions = () => router.push(`/admin/reports/new/contents?site=${encodeURIComponent(selectedSite)}&contract=${encodeURIComponent(selectedContract)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  const copyShareLink = async () => {
    if (navigator.clipboard) await navigator.clipboard.writeText(window.location.href);
    setNotice("Secure share link copied.");
  };
  const openExportModal = () => {
    setNotice("");
    setExportModalOpen(true);
  };
  const sendToClient = () => setNotice(`Report sent to ${clientEmail}.`);

  return <main className={shell.page}>
    <aside className={shell.sidebar}>
      <Link className={shell.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
      <button className={shell.workspaceSwitcher} type="button"><span className={shell.workspaceAvatar}>BC</span><span className={shell.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
      <div className={shell.navGroup}><span className={shell.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Reports"} />)}</div>
      <div className={shell.navGroup}><span className={shell.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
      <div className={shell.sidebarSpacer} />
      <div className={shell.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button"><Icon name="message" size={16} />Give feedback</button></div>
      <div className={shell.userRow}><span className={shell.userAvatar}>AO</span><span className={shell.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><Link className={shell.logout} href="/login" aria-label="Log out"><Icon name="logout" size={18} /></Link></div>
    </aside>
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Reports / Preview report</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="reportPreview" /> : <>
          <header className={styles.mobilePreviewHeader}><button type="button" aria-label="Back to report contents" onClick={editOptions}><Icon name="chevron-left" size={18} /></button><h1>Preview</h1><button type="button" aria-label="More preview options">…</button></header>
          <div className={styles.pageHeader}><div className={styles.pageHeaderCopy}><h1>Preview: Monthly evidence report — November 2025</h1><p>{selectedSite} · {selectedContract} · {period}</p></div><button className={styles.editButton} type="button" onClick={editOptions}><img src="/assets/site-detail/edit.svg" alt="" />Edit options</button></div>
          <div className={styles.previewLayout}>
            <div className={styles.previewStage}>
              <article className={styles.reportPaper} aria-label="Evidence report preview">
                <div className={styles.reportPaperHeader}><span className={styles.reportBrandMark}>BC</span><span className={styles.reportBrandCopy}><strong>Brightway Cleaning Ltd</strong><small>Evidence report</small></span><span className={styles.reportPrepared}><small>Prepared for</small><strong>Meridian Facilities Ltd</strong></span></div>
                <div className={styles.reportPaperIntro}><h2>Monthly Evidence Report — November 2025</h2><p>Contract MF-2025-014 · {selectedSite} · {period} · Generated 2 Dec 2025, 09:14 by Adaeze Okafor · ID RPT-2511-014</p></div>
                <div className={styles.reportStats}><div className={styles.reportStat}><strong>96%</strong><span>Evidence coverage</span></div><div className={styles.reportStat}><strong>412</strong><span>Records verified</span></div><div className={styles.reportStat}><strong>9 / 9</strong><span>Actions closed</span></div><div className={styles.reportStat}><strong>5h 40m</strong><span>Avg. time to fix</span></div></div>
                <h3 className={styles.reportSectionTitle}>1. Contract performance</h3>
                <div className={styles.reportTable}><div className={styles.reportTableHeader}><span>Requirement</span><span>Target</span><span>Achieved</span><span /></div>{contractRows.map(([requirement, target, achieved, status]) => <div className={styles.reportTableRow} key={requirement}><span>{requirement}</span><span>{target}</span><span>{achieved}</span><span className={`${styles.statusPill} ${status === "1 gap" ? styles.statusGap : styles.statusMet}`}>{status}</span></div>)}</div>
                <h3 className={styles.reportSectionTitle}>2. Photographic evidence (sample)</h3>
                <div className={styles.reportPhotos}>{photoCaptions.map((caption) => <PhotoPlaceholder caption={caption} key={caption} />)}</div>
                <div className={styles.reportWarning}><Icon name="alert" size={14} /><span>3.1 week of 24 Nov not evidenced — kitchen closed for refurbishment (agreed with client, 21 Nov).</span></div>
                <div className={styles.reportPaperFooter}><span>Page {page} of 14 · Records are time-stamped and verified in PureHive ESG</span><span className={styles.paperBrand}><img src="/assets/signup/logo-mark.svg" alt="" />PureHive</span></div>
              </article>
              <div className={styles.previewPager}><button className={styles.pagerButton} type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}><Icon name="chevron-left" size={16} /></button><span>Page {page} of 14</span><button className={styles.pagerButton} type="button" aria-label="Next page" disabled={page === 14} onClick={() => setPage((current) => Math.min(14, current + 1))}><Icon name="chevron-right" size={16} /></button></div>
            </div>
            <aside className={styles.exportPanel}>
              <section className={styles.exportCard}><h2>Export</h2><button className={`${styles.exportAction} ${styles.exportPrimary}`} type="button" onClick={openExportModal}><Icon name="download" size={20} />Download PDF</button><button className={`${styles.exportAction} ${styles.exportSecondary}`} type="button" onClick={openExportModal}><Icon name="file" size={20} />Export to Excel (.xlsx)</button><button className={styles.shareButton} type="button" onClick={copyShareLink}><Icon name="copy" size={18} />Copy secure share link</button></section>
              <section className={styles.exportCard}><h2>Report checks</h2><div className={styles.checkList}><div className={`${styles.checkRow} ${styles.checkSuccess}`}><Icon name="check-circle" size={18} /><span>All 412 records are supervisor-verified</span></div><div className={`${styles.checkRow} ${styles.checkSuccess}`}><Icon name="check-circle" size={18} /><span>Photos include time, site and user stamps</span></div><div className={`${styles.checkRow} ${styles.checkWarning}`}><Icon name="alert" size={18} /><span>1 gap explained (3.1, w/c 24 Nov)</span></div><div className={`${styles.checkRow} ${styles.checkSuccess}`}><Icon name="check-circle" size={18} /><span>No open issues in this period</span></div></div></section>
              <section className={`${styles.exportCard} ${styles.sectionsCard}`}><h2>Sections</h2>{sectionRows.map(([label, pageLabel]) => <div className={styles.sectionRow} key={label}><span>{label}</span><span>{pageLabel}</span></div>)}</section>
              {notice ? <p className={styles.notice} role="status">{notice}</p> : null}
            </aside>
          </div>
          <div className={styles.mobilePreviewBody}>
            <article className={styles.mobileReportCard} aria-label="Evidence report preview">
              <div className={styles.mobileReportCardHeader}><span className={styles.mobileReportBrandMark}>BC</span><span><strong>Brightway Cleaning Ltd</strong><small>Evidence report</small></span><small>For Meridian</small></div>
              <h2>Monthly Evidence Report — Nov 2025</h2>
              <div className={styles.mobileReportStats}><div><strong>96%</strong><span>Coverage</span></div><div><strong>412</strong><span>Verified</span></div><div><strong>9/9</strong><span>Actions</span></div></div>
              <div className={styles.mobileReportPhotos}>{photoCaptions.map((caption) => <div className={styles.mobileReportPhoto} key={`mobile-${caption}`}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8" cy="9" r="1.5" /><path d="m5 17 4-4 3 3 3-4 4 5" /></svg></div>)}</div>
              <div className={styles.mobileReportWarning}>3.1 w/c 24 Nov not evidenced — kitchen closed (agreed)</div>
            </article>
            <p className={styles.mobilePageHint}>Page 1 of 14 · swipe for more</p>
            <div className={styles.mobilePreviewChecks}><p><Icon name="check-circle" size={14} />All 412 records supervisor-verified</p><p><Icon name="alert" size={14} />1 gap explained</p></div>
          </div>
          <div className={styles.mobilePreviewActions}><button className={styles.mobileDownloadPrimary} type="button" onClick={openExportModal}><Icon name="download" size={15} />Download PDF</button><button className={styles.mobileDownloadSecondary} type="button" onClick={openExportModal}><Icon name="file" size={15} />Export to Excel (.xlsx)</button></div>
        </>}
      </div>
    </section>
    {exportModalOpen ? <div className={styles.modalScrim} role="presentation" onMouseDown={() => setExportModalOpen(false)}>
      <section className={styles.exportModal} role="dialog" aria-modal="true" aria-labelledby="report-ready-title" onMouseDown={(event) => event.stopPropagation()}>
        <header className={styles.modalHeader}>
          <div className={styles.modalHeaderCopy}><h2 id="report-ready-title">Report ready</h2><p>Saved to Reports. The PDF is locked — any later change creates a new version.</p></div>
          <button className={styles.modalClose} type="button" aria-label="Close export dialog" onClick={() => setExportModalOpen(false)}><span className={styles.desktopCloseIcon}><Icon name="x" size={18} /></span><span className={styles.mobileCloseIcon}><Icon name="chevron-left" size={18} /></span></button>
        </header>
        <div className={styles.modalBody}>
          <div className={styles.successRow}><Icon name="check-circle" size={20} /><span className={styles.desktopCopy}>RPT-2511-014 generated · 14 pages · 2 Dec 2025, 09:14</span><span className={styles.mobileCopy}>RPT-2511-014 · 14 pages · locked PDF</span></div>
          <div className={styles.downloadRow}><span className={styles.downloadTile}><Icon name="file" size={20} /></span><span className={styles.downloadCopy}><strong><span className={styles.desktopCopy}>Brightway_Meridian_CanaryWharf_Nov-2025.pdf</span><span className={styles.mobileCopy}>Brightway_Meridian_Nov-2025.pdf</span></strong><small>PDF · 4.2 MB</small></span><button className={styles.downloadButton} type="button" onClick={() => setNotice("PDF download started.")}><Icon name="download" size={16} /><span className={styles.downloadButtonText}>Download</span></button></div>
          <div className={styles.downloadRow}><span className={styles.downloadTile}><Icon name="grid" size={20} /></span><span className={styles.downloadCopy}><strong><span className={styles.desktopCopy}>Brightway_Meridian_CanaryWharf_Nov-2025.xlsx</span><span className={styles.mobileCopy}>Brightway_Meridian_Nov-2025.xlsx</span></strong><small><span className={styles.desktopCopy}>Excel · 6 sheets · 180 KB</span><span className={styles.mobileCopy}>Excel · 6 sheets</span></small></span><button className={styles.downloadButton} type="button" onClick={() => setNotice("Excel download started.")}><Icon name="download" size={16} /><span className={styles.downloadButtonText}>Download</span></button></div>
          <div className={styles.shareStack}><strong>Send to client</strong><div className={styles.shareRow}><label className={styles.emailField}><span>Client email</span><input value={clientEmail} onChange={(event) => setClientEmail(event.target.value)} /></label><button className={styles.sendButton} type="button" onClick={sendToClient}><Icon name="send" size={18} /><span className={styles.desktopCopy}>Send</span><span className={styles.mobileCopy}>Send report</span></button></div></div>
          <label className={styles.toggleRow}><button className={`${styles.toggle} ${shareLinkEnabled ? styles.toggleOn : ""}`} type="button" role="switch" aria-checked={shareLinkEnabled} aria-label="Share link expiry" onClick={() => setShareLinkEnabled((current) => !current)}><span /></button><span>Share link expires in 30 days and logs every view</span></label>
        </div>
        <footer className={styles.modalFooter}><span className={styles.modalFooterSpacer} /> <button className={styles.doneButton} type="button" onClick={() => setExportModalOpen(false)}>Done</button></footer>
      </section>
    </div> : null}
  </main>;
}
