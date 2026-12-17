/* eslint-disable @next/next/no-img-element -- The app shell uses local Figma-exported SVG assets. */
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../../dashboard/page.module.css";
import modalStyles from "../new/requirements/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "camera" | "calendar" | "check" | "check-circle" | "chevron-down" | "chevron-left" | "clipboard" | "contract" | "download" | "edit" | "file" | "grid" | "link" | "logout" | "message" | "more" | "plus" | "search" | "settings" | "shield" | "sites" | "team" | "upload" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  camera: <path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Zm4 5a4 4 0 1 0 8 0 4 4 0 0 0-8 0Z" />,
  calendar: <path d="M5 4h14v16H5V4Zm3-2v4m8-4v4M5 9h14" />,
  check: <path d="m5 12 4 4L19 6" />,
  "check-circle": <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v6h-6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  download: <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" />,
  edit: <path d="m4 17 9-9 4 4-9 9H4v-4Zm8-8 2-2a2.8 2.8 0 0 1 4 4l-2 2" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  link: <path d="m10 13.5 4-4m-7 7-1 1a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0m2-2 1-1a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <><circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0Z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  shield: <path d="M12 3 19 6v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3Zm-3 8 2 2 4-4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  upload: <path d="M12 16V4m0 0L8 8m4-4 4 4M5 14v5h14v-5" />,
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

type ContractDetail = {
  name: string;
  client: string;
  reference: string;
  period: string;
  frequency: string;
  sites: number;
  coverage: number;
  requirements: number;
  mappedEvidence: number;
  missingEvidence: number;
};

const contractDetails: Record<string, ContractDetail> = {
  "MF-2025-014": { name: "Office cleaning 2025–27", client: "Meridian Facilities Ltd", reference: "MF-2025-014", period: "1 Apr 2025 – 31 Mar 2027", frequency: "Monthly reports", sites: 2, coverage: 88, requirements: 8, mappedEvidence: 214, missingEvidence: 3 },
  "LE-CL-332": { name: "School cleaning — Lambeth", client: "Lambeth Education", reference: "LE-CL-332", period: "1 Apr 2025 – 31 Mar 2027", frequency: "Monthly reports", sites: 3, coverage: 71, requirements: 11, mappedEvidence: 173, missingEvidence: 4 },
  "NHSPS-8812": { name: "Clinical cleaning", client: "NHS Property Services", reference: "NHSPS-8812", period: "1 Jan 2025 – 31 Dec 2025", frequency: "Monthly reports", sites: 1, coverage: 96, requirements: 14, mappedEvidence: 248, missingEvidence: 0 },
  "IH-2024-07": { name: "Residential common areas", client: "Islington Homes", reference: "IH-2024-07", period: "1 Jan 2025 – 31 Dec 2025", frequency: "Monthly reports", sites: 2, coverage: 93, requirements: 6, mappedEvidence: 151, missingEvidence: 1 },
  "NRL-221": { name: "Retail park cleaning", client: "Northgate Retail Ltd", reference: "NRL-221", period: "1 Jan 2025 – 31 Dec 2025", frequency: "Monthly reports", sites: 1, coverage: 100, requirements: 5, mappedEvidence: 126, missingEvidence: 0 },
  "RIVERSIDE-DRAFT": { name: "Riverside — tender draft", client: "Riverside Estates", reference: "—", period: "Draft contract", frequency: "Not set", sites: 1, coverage: 0, requirements: 3, mappedEvidence: 0, missingEvidence: 0 },
};

type Requirement = {
  ref: string;
  name: string;
  category: string;
  frequency: string;
  evidence: string[];
  applies: string;
  target: string;
  coverage: number;
};

const requirements: Requirement[] = [
  { ref: "2.1", name: "Daily washroom inspection", category: "Hygiene", frequency: "Daily", evidence: ["Photo", "Checklist", "Sign-off"], applies: "2 sites", target: "100% of days", coverage: 72 },
  { ref: "2.2", name: "Daily floor cleaning — all levels", category: "Cleaning", frequency: "Daily", evidence: ["Checklist"], applies: "2 sites", target: "100% of days", coverage: 100 },
  { ref: "2.3", name: "Daily waste removal", category: "Waste", frequency: "Daily", evidence: ["Log"], applies: "2 sites", target: "100% of days", coverage: 100 },
  { ref: "2.4", name: "Kitchen wipe-down", category: "Hygiene", frequency: "Daily", evidence: ["Photo"], applies: "Canary Wharf", target: "100% of days", coverage: 94 },
  { ref: "3.1", name: "Weekly deep clean — kitchens", category: "Deep clean", frequency: "Weekly", evidence: ["Photo", "Sign-off"], applies: "Canary Wharf", target: "4 per month", coverage: 50 },
  { ref: "3.2", name: "Monthly window cleaning (internal)", category: "Periodic", frequency: "Monthly", evidence: ["Photo"], applies: "2 sites", target: "1 per month", coverage: 100 },
  { ref: "4.1", name: "Issues resolved within 24 h", category: "KPI", frequency: "Per issue", evidence: ["Sign-off"], applies: "2 sites", target: "≥ 95%", coverage: 93 },
  { ref: "5.1", name: "Monthly client report", category: "Reporting", frequency: "Monthly", evidence: ["Document"], applies: "Contract", target: "By 5th of month", coverage: 100 },
];

const tabs = ["Requirements (8)", "Evidence coverage", "Missing evidence (3)", "Documents", "Reports"];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function StatusBadge({ children, tone = "active" }: { children: ReactNode; tone?: "active" | "neutral" }) {
  return <span className={`${styles.statusBadge} ${tone === "active" ? styles.statusActive : styles.statusNeutral}`}><i />{children}</span>;
}

function MetricCard({ icon, label, value, detail, tone = "brand" }: { icon: IconName; label: string; value: string; detail: string; tone?: "brand" | "warning" | "success" | "danger" }) {
  return <article className={styles.metricCard}><span className={`${styles.metricIcon} ${styles[`metric${tone[0].toUpperCase()}${tone.slice(1)}`]}`}><Icon name={icon} size={18} /></span><span className={styles.metricLabel}>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}

function MobileRequirementCard({ item, onEdit }: { item: Requirement; onEdit: (item: Requirement) => void }) {
  const evidenceIcon = (evidence: string): IconName => evidence === "Photo" ? "activity" : evidence === "Checklist" ? "clipboard" : evidence === "Sign-off" ? "check" : "file";
  const progressTone = item.coverage < 60 ? styles.coverageDanger : item.coverage < 95 ? styles.coverageWarning : styles.coverageSuccess;
  const mobileName = item.ref === "2.2" ? "Daily floor cleaning" : item.name;
  return <article className={styles.mobileRequirementCard}>
    <div className={styles.mobileRequirementHeading}>
      <span className={styles.mobileRequirementRef}>{item.ref}</span>
      <strong>{mobileName}</strong>
      <button className={styles.mobileEditRequirement} type="button" aria-label={`Edit ${mobileName}`} onClick={() => onEdit(item)}><Icon name="edit" size={16} /></button>
    </div>
    <div className={styles.mobileRequirementEvidence}><span className={styles.mobileRequirementFrequency}>{item.frequency}</span><span className={styles.mobileRequirementPills}>{item.evidence.map((evidence) => <span className={styles.mobileRequirementPill} key={evidence}><Icon name={evidenceIcon(evidence)} size={11} />{evidence}</span>)}</span></div>
    <div className={styles.mobileRequirementProgress}><span className={styles.coverageLine}><i className={progressTone} style={{ width: `${item.coverage}%` }} /></span><small>{item.coverage}%</small></div>
  </article>;
}

const coverageHistory = [
  { label: "14 Oct", value: "82%", height: 62, tone: "warning" },
  { label: "21 Oct", value: "86%", height: 70, tone: "brand" },
  { label: "28 Oct", value: "91%", height: 78, tone: "brand" },
  { label: "4 Nov", value: "94%", height: 85, tone: "brand" },
  { label: "11 Nov", value: "96%", height: 86, tone: "success" },
  { label: "18 Nov", value: "93%", height: 84, tone: "brand" },
  { label: "25 Nov", value: "97%", height: 87, tone: "success" },
  { label: "1 Dec", value: "88%", height: 79, tone: "brand" },
] as const;

const coverageSites = [
  { label: "Canary Wharf Tower", value: 84, meta: "2 gaps · below target", tone: "warning" },
  { label: "Kingsway Offices", value: 95, meta: "1 gap · on target", tone: "success" },
] as const;

function CoveragePanel({ contract, mobile = false }: { contract: ContractDetail; mobile?: boolean }) {
  const visibleRequirements = mobile ? [requirements[0], requirements[1], requirements[3], requirements[4]] : requirements.slice(0, 7);
  const requirementName = (item: Requirement) => item.ref === "2.2" ? "Daily floor cleaning" : item.ref === "3.2" ? "Monthly window cleaning" : item.ref === "4.1" ? "Issues resolved < 24h" : item.name;
  const coverageBarClass = (tone: "brand" | "warning" | "success") => tone === "warning" ? styles.coverageBarWarning : tone === "success" ? styles.coverageBarSuccess : styles.coverageBarBrand;
  const progressClass = (coverage: number) => coverage < 60 ? styles.coverageDanger : coverage < 80 ? styles.coverageWarning : styles.coverageSuccess;
  const valueClass = (coverage: number) => coverage < 60 ? `${styles.coverageRequirementTopValue} ${styles.coverageDangerText}` : styles.coverageRequirementTopValue;

  return <div className={`${styles.coveragePanel} ${mobile ? styles.mobileCoveragePanel : ""}`}>
    <section className={`${styles.coverageSummaryPanel} ${mobile ? styles.mobileCoverageSummaryPanel : ""}`} aria-label="Overall evidence coverage">
      <div className={styles.coverageSummaryCopy}><span className={`${styles.coverageOverline} ${styles.coverageOverlineDesktop}`}>OVERALL COVERAGE · DEC TO DATE</span><span className={`${styles.coverageOverline} ${styles.coverageOverlineMobile}`}>OVERALL · DEC TO DATE</span><strong>{contract.coverage}%</strong><p>{mobile ? "214 of 243 required records verified" : "Target 95% · 214 of 243 required records verified"}</p></div>
      <div className={styles.coverageChart}>{coverageHistory.map((item) => <div className={styles.coverageBar} key={item.label}><strong>{item.value}</strong><span className={`${styles.coverageBarFill} ${coverageBarClass(item.tone)}`} style={{ height: `${item.height}px` }} /><small>{item.label}</small></div>)}</div>
    </section>
    <div className={styles.coverageRequirementSection}><span className={styles.coverageSectionLabel}>BY REQUIREMENT</span><section className={styles.coverageCard}><div className={styles.coverageCardHeader}><div><h2>Coverage by requirement</h2><p>December to date</p></div></div>{visibleRequirements.map((item) => <div className={styles.coverageRequirementRow} key={item.ref}><div className={styles.coverageRequirementTop}><strong className={styles.coverageRequirementLabel}>{item.ref} {requirementName(item)}</strong><strong className={valueClass(item.coverage)}>{item.coverage}%</strong></div><div className={styles.coverageRequirementProgress}><span className={styles.coverageLine}><i className={progressClass(item.coverage)} style={{ width: `${item.coverage}%` }} /></span><small className={item.coverage < 60 ? styles.coverageDangerText : undefined}>{item.coverage}%</small></div></div>)}</section></div>
    <section className={styles.coverageCard}><div className={styles.coverageCardHeader}><div><h2>By site</h2></div></div>{coverageSites.map((site) => <div className={styles.coverageSiteRow} key={site.label}><div className={styles.coverageSiteLabel}><strong>{site.label}</strong><strong>{site.value}%</strong></div><span className={styles.coverageLine}><i className={site.tone === "warning" ? styles.coverageWarning : styles.coverageSuccess} style={{ width: `${site.value}%` }} /></span><small>{site.meta}</small></div>)}<div className={styles.coverageAssurance}><Icon name="shield" size={18} /><p>Every verified record in this view has photo, timestamp, user and supervisor sign-off.</p></div></section>
  </div>;
}

const missingEvidenceRows = [
  { ref: "2.1", requirement: "Daily washroom inspection", frequency: "Daily", site: "Canary Wharf Tower", missing: "Wed 3 Dec", gap: "1 day" },
  { ref: "2.4", requirement: "Kitchen wipe-down", frequency: "Daily", site: "Canary Wharf Tower", missing: "Fri 5 Dec", gap: "1 day" },
  { ref: "3.1", requirement: "Weekly deep clean — kitchens", frequency: "Weekly", site: "Canary Wharf Tower", missing: "w/c 1 Dec", gap: "1 visit" },
] as const;

function MissingEvidenceActions({ mobile = false }: { mobile?: boolean }) {
  return <div className={mobile ? styles.mobileMissingEvidenceActions : styles.missingEvidenceActions}>
    <button className={styles.missingEvidenceAction} type="button"><Icon name="link" size={14} />Link</button>
    <button className={styles.missingEvidenceAction} type="button"><Icon name="message" size={14} />Request</button>
    <button className={mobile ? styles.mobileMissingEvidenceNotRequired : styles.missingEvidenceNotRequired} type="button">{mobile ? "N/A…" : "Not required…"}</button>
  </div>;
}

function MissingEvidencePanel({ mobile = false }: { mobile?: boolean }) {
  if (mobile) {
    return <section className={styles.mobileMissingEvidencePanel} aria-label="Missing evidence requirements">{missingEvidenceRows.map((row) => <article className={styles.mobileMissingEvidenceCard} key={row.ref}><strong>{row.requirement}</strong><small>{row.site} · {row.missing}</small><MissingEvidenceActions mobile /></article>)}</section>;
  }

  return <div className={styles.missingEvidencePanel}>
    <div className={styles.missingEvidenceWarning}><Icon name="alert" size={17} /><div><strong>3 gaps on this contract · report due 31 Dec</strong><p>Gaps left open appear in the client report as “Not evidenced”, with your explanation if you add one.</p></div></div>
    <section className={styles.missingEvidenceTable} aria-label="Missing evidence requirements"><div className={styles.missingEvidenceTableHeader}><span>Requirement</span><span>Site</span><span>Missing for</span><span>Gap</span><span aria-hidden="true" /></div>{missingEvidenceRows.map((row) => <div className={styles.missingEvidenceTableRow} key={row.ref}><div className={styles.missingEvidenceRequirement}><strong>{row.requirement}</strong><small>Ref {row.ref} · {row.frequency}</small></div><span>{row.site}</span><span className={styles.missingEvidenceDate}>{row.missing}</span><span>{row.gap}</span><MissingEvidenceActions /></div>)}</section>
  </div>;
}

const contractDocuments = [
  { title: "MF-2025-014 — signed contract.pdf", meta: "PDF · 2.4 MB", uploadedBy: "Adaeze O.", initials: "AO", date: "1 Apr 2025" },
  { title: "Cleaning specification v3.pdf", meta: "PDF · 1.1 MB · source of requirements 2.1–5.1", uploadedBy: "Adaeze O.", initials: "AO", date: "1 Apr 2025" },
  { title: "Variation 2 — kitchen deep clean.pdf", meta: "PDF · 340 KB", uploadedBy: "Adaeze O.", initials: "AO", date: "12 Sep 2025" },
  { title: "Site induction — Canary Wharf.pdf", meta: "PDF · 860 KB", uploadedBy: "Tunde A.", initials: "TA", date: "3 Apr 2025" },
] as const;

function DocumentsPanel({ mobile = false }: { mobile?: boolean }) {
  if (mobile) {
    return <section className={styles.mobileDocumentsPanel} aria-label="Contract documents">{contractDocuments.map((document) => <article className={styles.mobileDocumentCard} key={document.title}><Icon name="file" size={16} /><span className={styles.mobileDocumentCopy}><strong>{document.title}</strong><small>{document.meta} · {document.date}</small></span><button className={styles.mobileDocumentDownload} type="button" aria-label={`Download ${document.title}`}><Icon name="download" size={15} /></button></article>)}<button className={styles.mobileUploadDocument} type="button"><Icon name="upload" size={14} />Upload document</button></section>;
  }

  return <section className={styles.documentsPanel} aria-label="Contract documents"><div className={styles.documentsHeader}><div><h2>Documents</h2><p>Keep with the contract for audits and client queries.</p></div><button className={styles.documentsUploadButton} type="button"><Icon name="upload" size={15} />Upload document</button></div><div className={styles.documentsTable}><div className={styles.documentsTableHeader}><span>File</span><span>Uploaded by</span><span>Date</span><span aria-hidden="true" /></div>{contractDocuments.map((document) => <div className={styles.documentsTableRow} key={document.title}><div className={styles.documentFileCell}><Icon name="file" size={16} /><span><strong>{document.title}</strong><small>{document.meta}</small></span></div><span className={styles.documentUploader}><i>{document.initials}</i>{document.uploadedBy}</span><span>{document.date}</span><button className={styles.documentDownload} type="button"><Icon name="download" size={14} />Download</button></div>)}</div></section>;
}

const contractReports = [
  { title: "Monthly evidence report — November", mobileTitle: "Monthly report — November", meta: "1–30 Nov · 14 pages", mobileMeta: "Shared with client", created: "2 Dec" },
  { title: "Monthly evidence report — October", mobileTitle: "Monthly report — October", meta: "1–31 Oct · 13 pages", mobileMeta: "Shared with client", created: "3 Nov" },
  { title: "Monthly evidence report — September", mobileTitle: "Monthly report — September", meta: "1–30 Sep · 12 pages", mobileMeta: "Shared with client", created: "2 Oct" },
] as const;

function ReportStatus() {
  return <span className={styles.reportStatus}><i />Shared</span>;
}

function ReportsPanel({ mobile = false }: { mobile?: boolean }) {
  if (mobile) {
    return <section className={styles.mobileReportsPanel} aria-label="Contract reports"><div className={styles.mobileReportsSummary}><div><span className={styles.mobileReportsSummaryTitle}>Next report due 31 Dec</span><small>88% evidenced · 3 gaps</small></div><button className={styles.mobileBuildReportButton} type="button"><Icon name="file" size={14} />Build December report</button></div><div className={styles.mobileReportsList}>{contractReports.map((report) => <article className={styles.mobileReportCard} key={report.title}><Icon name="file" size={16} /><span><strong>{report.mobileTitle}</strong><small>{report.mobileMeta}</small></span><ReportStatus /></article>)}</div></section>;
  }

  return <section className={styles.reportsPanel} aria-label="Contract reports"><div className={styles.reportsSummary}><div className={styles.reportsSummaryCopy}><Icon name="calendar" size={15} /><span><strong>Next monthly report due 31 Dec</strong><small>December is 88% evidenced so far · 3 gaps to fix</small></span></div><button className={styles.reportsBuildButton} type="button"><Icon name="file" size={14} />Build December report</button></div><div className={styles.reportsTable}><div className={styles.reportsTableHeader}><span>Report</span><span>Status</span><span>Created</span><span aria-hidden="true" /></div>{contractReports.map((report) => <div className={styles.reportsTableRow} key={report.title}><div className={styles.reportFileCell}><Icon name="file" size={16} /><span><strong>{report.title}</strong><small>{report.meta}</small></span></div><ReportStatus /><span>{report.created}</span><button className={styles.reportPdfButton} type="button"><Icon name="download" size={14} />PDF</button></div>)}</div></section>;
}

type AddRequirementModalProps = { mode?: "add" | "edit"; initialRequirement?: Requirement; onClose: () => void; onSave: () => void; onArchive?: () => void };

function AddRequirementModal({ mode = "add", initialRequirement, onClose, onSave, onArchive }: AddRequirementModalProps) {
  const seed = initialRequirement ?? requirements[0];
  const isEdit = mode === "edit";
  const [requirement, setRequirement] = useState(seed.name);
  const [contractRef, setContractRef] = useState(isEdit ? `Schedule ${seed.ref}` : "");
  const [category, setCategory] = useState(seed.category);
  const [appliesTo, setAppliesTo] = useState(seed.applies === "2 sites" ? "All sites on this contract (2)" : seed.applies);
  const [frequency, setFrequency] = useState(seed.frequency);
  const [days, setDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const [evidence, setEvidence] = useState(seed.evidence.map((item) => item === "Sign-off" ? "Supervisor sign-off" : item === "Document" || item === "Log" ? "Log / document" : item));
  const [target, setTarget] = useState(isEdit ? "100% of required days" : "100% of days");
  const [reportedToClient, setReportedToClient] = useState(isEdit ? "Monthly report" : "Yes — include in client reports");
  const [autoMap, setAutoMap] = useState(true);
  const [openSelect, setOpenSelect] = useState<"category" | "appliesTo" | "reportedToClient" | null>(null);
  const categoryRef = useRef<HTMLDivElement | null>(null);
  const appliesToRef = useRef<HTMLDivElement | null>(null);
  const reportedToClientRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const handlePointerDown = (event: PointerEvent) => {
      const ref = openSelect === "category" ? categoryRef : openSelect === "appliesTo" ? appliesToRef : reportedToClientRef;
      if (event.target instanceof Node && ref.current?.contains(event.target)) return;
      setOpenSelect(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    if (openSelect) document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [onClose, openSelect]);

  const selectOptions = {
    category: ["Hygiene", "Cleaning", "Waste", "Deep clean", "KPI", "Reporting"],
    appliesTo: ["All sites on this contract (2)", "Canary Wharf Tower", "Kingsway Offices"],
    reportedToClient: ["Monthly report", "Yes — include in client reports", "No — keep internal"],
  };
  const toggleDay = (day: string) => setDays((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day]);
  const toggleEvidence = (item: string) => setEvidence((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]);
  const renderSelect = (kind: "category" | "appliesTo" | "reportedToClient", label: string, value: string, setValue: (next: string) => void, ref: RefObject<HTMLDivElement | null>) => <div className={modalStyles.modalFieldGroup}><span>{label}</span><div className={modalStyles.modalSelectWrap} ref={ref}><button className={modalStyles.modalFieldButton} type="button" aria-haspopup="listbox" aria-expanded={openSelect === kind} onClick={() => setOpenSelect((current) => current === kind ? null : kind)}><span>{value}</span><Icon name="chevron-down" size={18} /></button>{openSelect === kind ? <div className={modalStyles.modalDropdown} role="listbox">{selectOptions[kind].map((option) => <button key={option} type="button" role="option" aria-selected={option === value} onClick={() => { setValue(option); setOpenSelect(null); }}>{option}</button>)}</div> : null}</div></div>;
  const evidenceOptions: { label: string; copy: string; icon: IconName }[] = [
    { label: "Photo", copy: "At least 1 per visit", icon: "camera" },
    { label: "Checklist", copy: "Inspection items", icon: "clipboard" },
    { label: "Supervisor sign-off", copy: "Must be verified", icon: "shield" },
    { label: "Log / document", copy: "Upload or log entry", icon: "file" },
  ];

  return <div className={modalStyles.modalScrim} role="presentation" onClick={onClose}><section className={modalStyles.addModal} role="dialog" aria-modal="true" aria-labelledby="contract-requirement-modal-title" onClick={(event) => event.stopPropagation()}>
    <header className={modalStyles.modalHeader}><div><h2 id="contract-requirement-modal-title">{isEdit ? `Edit requirement · ${seed.ref}` : "Add requirement"}</h2><p>{isEdit ? "Changes apply from today. Evidence already mapped stays linked, and the change is logged in the audit history." : "Copy the obligation from the contract, then choose what evidence proves it."}</p></div><button className={modalStyles.modalClose} type="button" aria-label={`Close ${isEdit ? "edit" : "add"} requirement`} onClick={onClose}><span className={modalStyles.desktopModalCloseIcon}><Icon name="x" size={18} /></span><span className={modalStyles.mobileModalBackIcon}><Icon name="chevron-left" size={18} /></span></button></header>
    <div className={modalStyles.modalBody}>
      <div className={modalStyles.modalRow}><label className={modalStyles.modalFieldGroup}><span>Requirement</span><input className={modalStyles.modalField} value={requirement} onChange={(event) => setRequirement(event.target.value)} /></label><label className={`${modalStyles.modalFieldGroup} ${modalStyles.modalOptionalRef}`}><span>Contract ref (optional)</span><input className={modalStyles.modalField} value={contractRef} onChange={(event) => setContractRef(event.target.value)} /></label></div>
      <div className={modalStyles.modalRow}>{renderSelect("category", "Category", category, setCategory, categoryRef)}{renderSelect("appliesTo", "Applies to", appliesTo, setAppliesTo, appliesToRef)}</div>
      <div className={modalStyles.modalGroup}><span className={modalStyles.modalLabel}>Frequency</span><div className={modalStyles.chipRow}>{["Daily", "Weekly", "Monthly", "Per visit", "Per issue"].map((option) => <button className={`${modalStyles.choiceChip} ${frequency === option ? modalStyles.choiceChipActive : ""}`} type="button" key={option} onClick={() => setFrequency(option)}>{option}</button>)}</div></div>
      <div className={modalStyles.modalGroup}><span className={modalStyles.modalLabel}>Required on</span><div className={modalStyles.dayRow}>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <button className={`${modalStyles.dayButton} ${days.includes(day) ? modalStyles.dayActive : ""}`} type="button" key={day} onClick={() => toggleDay(day)}>{day}</button>)}</div></div>
      <div className={modalStyles.modalGroup}><span className={modalStyles.modalLabel}>Evidence that proves it</span><div className={modalStyles.evidenceGrid}>{evidenceOptions.map((item) => { const selected = evidence.includes(item.label); return <button className={`${modalStyles.evidenceOption} ${selected ? modalStyles.evidenceOptionSelected : ""}`} type="button" key={item.label} onClick={() => toggleEvidence(item.label)}><span className={`${modalStyles.checkbox} ${selected ? modalStyles.checkboxSelected : ""}`}>{selected ? <Icon name="check" size={14} /> : null}</span><Icon name={item.icon} size={18} /><span><strong>{item.label}</strong><small>{item.copy}</small></span></button>; })}</div></div>
      <div className={`${modalStyles.modalRow} ${modalStyles.modalTargetRow}`}><label className={modalStyles.modalFieldGroup}><span>Target / KPI</span><input className={modalStyles.modalField} value={target} onChange={(event) => setTarget(event.target.value)} /></label>{renderSelect("reportedToClient", "Reported to client", reportedToClient, setReportedToClient, reportedToClientRef)}</div>
      <div className={modalStyles.autoMapRule}><div className={modalStyles.autoMapHeader}><Icon name="link" size={18} /><strong>Automatic mapping</strong><span /><button className={`${modalStyles.toggle} ${autoMap ? modalStyles.toggleOn : ""}`} type="button" aria-pressed={autoMap} onClick={() => setAutoMap((current) => !current)}><i /></button></div><p>When an operative records “Washroom inspection” at Canary Wharf Tower or Kingsway Offices, link it to this requirement.</p></div>
    </div>
    <footer className={`${modalStyles.modalFooter} ${isEdit ? modalStyles.modalFooterEdit : ""}`}>{isEdit ? <button className={modalStyles.modalArchive} type="button" onClick={onArchive}><Icon name="x" size={16} />Archive requirement</button> : <span>Saved to the contract&apos;s requirement library</span>}<div><button className={modalStyles.modalCancel} type="button" onClick={onClose}>Cancel</button><button className={modalStyles.modalSave} type="button" onClick={onSave}>{isEdit ? "Save changes" : "Add requirement"}</button></div></footer>
  </section></div>;
}

export default function ContractDetailPage() {
  const loading = useDemoLoading();
  const params = useParams<{ contractId?: string }>();
  const contract = contractDetails[params?.contractId ?? "MF-2025-014"] ?? contractDetails["MF-2025-014"];
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [addRequirementOpen, setAddRequirementOpen] = useState(false);
  const [openAction, setOpenAction] = useState<string | null>(null);
  const [editRequirement, setEditRequirement] = useState<Requirement | null>(null);
  const actionRef = useRef<HTMLSpanElement | null>(null);
  const coverageTabActive = activeTab === tabs[1];
  const missingEvidenceTabActive = activeTab === tabs[2];
  const documentsTabActive = activeTab === tabs[3];
  const reportsTabActive = activeTab === tabs[4];
  const secondaryTabActive = coverageTabActive || missingEvidenceTabActive || documentsTabActive || reportsTabActive;

  useEffect(() => {
    if (!openAction) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && actionRef.current?.contains(event.target)) return;
      setOpenAction(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openAction]);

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
      <header className={shell.topbar}><p className={shell.breadcrumb}>Contracts / {contract.name}</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="contractDetail" /> : <>
          <div className={`${styles.desktopContractView} ${secondaryTabActive ? styles.desktopSecondaryTabActive : ""}`}>
          <div className={styles.contractHeader}>
            <div className={styles.contractHeaderMain}><span className={styles.contractIcon}><Icon name="contract" size={24} /></span><div className={styles.contractHeaderCopy}><div className={styles.titleRow}><h1>{contract.name}</h1><StatusBadge>Active</StatusBadge></div><p>{contract.client} · {contract.reference} · {contract.period} · {contract.frequency}</p></div></div>
            <div className={styles.headerActions}><Link className={styles.outlineButton} href="/admin/contracts/new">Edit contract</Link><Link className={styles.primaryButton} href="/admin/reports"><Icon name="file" size={17} />Build report</Link></div>
          </div>

          <nav className={styles.tabs} aria-label="Contract sections">{tabs.map((tab) => <button className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ""}`} key={tab} type="button" aria-current={activeTab === tab ? "page" : undefined} onClick={() => setActiveTab(tab)}>{tab}</button>)}</nav>
          {coverageTabActive ? <CoveragePanel contract={contract} /> : null}
          {missingEvidenceTabActive ? <MissingEvidencePanel /> : null}
          {documentsTabActive ? <DocumentsPanel /> : null}
          {reportsTabActive ? <ReportsPanel /> : null}

          <div className={styles.metrics}><MetricCard icon="activity" label="Coverage this month" value={`${contract.coverage}%`} detail="Target 95%" tone="brand" /><MetricCard icon="clipboard" label="Requirements" value={String(contract.requirements)} detail="6 daily · 1 weekly · 1 monthly" tone="brand" /><MetricCard icon="link" label="Mapped evidence" value={String(contract.mappedEvidence)} detail="Auto 201 · manual 13" tone="brand" /><MetricCard icon="alert" label="Missing evidence" value={String(contract.missingEvidence)} detail="Fix before 31 Dec report" tone="danger" /></div>

          <section className={styles.requirementsSection} aria-labelledby="requirement-library-title"><div className={styles.requirementsToolbar}><div><h2 id="requirement-library-title">Requirement library</h2><p>What this contract asks you to prove, and the evidence that proves it.</p></div><div className={styles.toolbarActions}><button className={styles.outlineButton} type="button">Import from template</button><button className={styles.primaryButton} type="button" onClick={() => setAddRequirementOpen(true)}><Icon name="plus" size={17} />Add requirement</button></div></div><div className={styles.table}><div className={`${styles.tableRow} ${styles.tableHeader}`}><span>REF</span><span>Requirement</span><span>Frequency</span><span>Evidence required</span><span>Applies to</span><span>Target</span><span>This month</span><span aria-hidden="true" /></div>{requirements.map((item) => <div className={styles.tableRow} key={item.ref}><span className={styles.refCell}>{item.ref}</span><span className={styles.requirementCell}><strong>{item.name}</strong><small>{item.category}</small></span><span>{item.frequency}</span><span className={styles.evidenceCell}>{item.evidence.map((evidence) => <span key={evidence}><Icon name={evidence === "Photo" ? "activity" : evidence === "Checklist" ? "clipboard" : evidence === "Sign-off" ? "check" : evidence === "Document" ? "file" : "file"} size={12} />{evidence}</span>)}</span><span>{item.applies}</span><span>{item.target}</span><span className={styles.coverageCell}><span className={styles.coverageLine}><i className={item.coverage < 60 ? styles.coverageDanger : item.coverage < 95 ? styles.coverageWarning : styles.coverageSuccess} style={{ width: `${item.coverage}%` }} /></span><small>{item.coverage}%</small></span><span className={styles.rowAction} ref={openAction === item.ref ? actionRef : undefined}><button className={styles.moreButton} type="button" aria-label={`More actions for ${item.name}`} aria-expanded={openAction === item.ref} onClick={() => setOpenAction((current) => current === item.ref ? null : item.ref)}><Icon name="more" size={18} /></button>{openAction === item.ref ? <div className={styles.actionMenu} role="menu"><button type="button" onClick={() => { setEditRequirement(item); setOpenAction(null); }}><Icon name="edit" size={14} />Edit requirement</button><button type="button" onClick={() => setOpenAction(null)}>Duplicate</button><button className={styles.destructive} type="button" onClick={() => setOpenAction(null)}>Delete</button></div> : null}</span></div>)}</div></section>
          </div>
          <div className={`${styles.mobileContractView} ${coverageTabActive ? styles.mobileCoverageActiveView : ""} ${missingEvidenceTabActive ? styles.mobileMissingEvidenceActiveView : ""}`}>
            <header className={styles.mobileContractTopbar}><Link className={styles.mobileBackButton} href="/admin/contracts" aria-label="Back to contracts"><Icon name="chevron-left" size={18} /></Link><h1>{contract.name}</h1><button className={styles.mobileMoreButton} type="button" aria-label="More contract options"><Icon name="more" size={18} /></button></header>
            {!coverageTabActive ? <div className={styles.mobileContractMeta}><span className={styles.mobileActiveBadge}><i />Active</span><span>· {contract.frequency}</span><small>{contract.client} · {contract.reference}</small></div> : null}
            <nav className={styles.mobileContractTabs} aria-label="Contract sections"><button className={activeTab === tabs[0] ? styles.mobileContractTabActive : ""} type="button" onClick={() => setActiveTab(tabs[0])}>Reqs {contract.requirements}</button><button className={activeTab === tabs[1] ? styles.mobileContractTabActive : ""} type="button" onClick={() => setActiveTab(tabs[1])}>Coverage</button><button className={activeTab === tabs[2] ? styles.mobileContractTabActive : ""} type="button" onClick={() => setActiveTab(tabs[2])}>Gaps {contract.missingEvidence}</button><button className={activeTab === tabs[3] ? styles.mobileContractTabActive : ""} type="button" onClick={() => setActiveTab(tabs[3])}>Docs</button><button className={activeTab === tabs[4] ? styles.mobileContractTabActive : ""} type="button" onClick={() => setActiveTab(tabs[4])}>Reports</button></nav>
            {coverageTabActive ? <CoveragePanel contract={contract} mobile /> : missingEvidenceTabActive ? <MissingEvidencePanel mobile /> : documentsTabActive ? <DocumentsPanel mobile /> : reportsTabActive ? <ReportsPanel mobile /> : <><section className={styles.mobileCoverageSummary} aria-label="Coverage this month"><div><span>COVERAGE THIS MONTH</span><strong>{contract.coverage}%</strong></div><div><small>Target 95%</small><small>{contract.missingEvidence} missing</small></div></section>
            <section className={styles.mobileRequirementList} aria-label="Contract requirements">{[requirements[0], requirements[1], requirements[4]].map((item) => <MobileRequirementCard item={item} key={item.ref} onEdit={setEditRequirement} />)}</section>
            <button className={styles.mobileAddRequirement} type="button" onClick={() => setAddRequirementOpen(true)}><Icon name="plus" size={16} />Requirement</button></>}
          </div>
        </>}
      </div>
      {addRequirementOpen ? <AddRequirementModal onClose={() => setAddRequirementOpen(false)} onSave={() => setAddRequirementOpen(false)} /> : null}
      {editRequirement ? <AddRequirementModal mode="edit" initialRequirement={editRequirement} onClose={() => setEditRequirement(null)} onSave={() => setEditRequirement(null)} onArchive={() => setEditRequirement(null)} /> : null}
    </section>
    <MobileFooter active="contracts" />
  </main>;
}
