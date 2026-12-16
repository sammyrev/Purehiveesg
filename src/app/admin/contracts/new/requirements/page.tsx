/* eslint-disable @next/next/no-img-element -- The shell uses local Figma-exported assets. */
"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../../../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "building" | "calendar" | "camera" | "check" | "chevron-down" | "chevron-left" | "chevron-right" | "clipboard" | "clock" | "contract" | "file" | "grid" | "image" | "link" | "logout" | "message" | "more" | "plus" | "search" | "settings" | "shield" | "sites" | "target" | "team" | "upload" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  building: <path d="M5 21V5l7-3 7 3v16M8 8h1m3 0h1m3 0h1M8 12h1m3 0h1m3 0h1M8 16h1m3 0h1m3 0h1M10 21v-3h4v3" />,
  calendar: <path d="M5 4h14v16H5V4Zm3-2v4m8-4v4M5 9h14" />,
  camera: <path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Zm4 5a4 4 0 1 0 8 0 4 4 0 0 0-8 0Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  "chevron-right": <path d="m9 18 6-6-6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  clock: <path d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  image: <path d="M4 5h16v14H4V5Zm2 11 3-3 2 2 3-4 4 5M9 9h.01" />,
  link: <path d="m9 15-1 1a4 4 0 0 1-6-6l3-3a4 4 0 0 1 6 0m4 3 1-1a4 4 0 0 1 6 6l-3 3a4 4 0 0 1-6 0m-5-4 8-8" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <path d="M6 12h.01M12 12h.01M18 12h.01" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  shield: <path d="M12 3 19 6v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3Zm-3 8 2 2 4-4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  target: <path d="M12 3v3m0 12v3M3 12h3m12 0h3M6.3 6.3l2.1 2.1m7.2 7.2 2.1 2.1m0-11.4-2.1 2.1m-7.2 7.2-2.1 2.1M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  upload: <path d="M12 15V4m0 0L8 8m4-4 4 4M5 15v4h14v-4" />,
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

type Requirement = {
  ref: string;
  name: string;
  category: string;
  frequency: string;
  evidence: { label: string; icon: IconName }[];
  applies: string;
  target: string;
  progress: number;
  progressTone: "green" | "amber";
};

const requirements: Requirement[] = [
  { ref: "2.1", name: "Daily washroom inspection", category: "Hygiene", frequency: "Daily", evidence: [{ label: "Photo", icon: "camera" }, { label: "Checklist", icon: "clipboard" }, { label: "Sign-off", icon: "shield" }], applies: "2 sites", target: "100% of days", progress: 72, progressTone: "amber" },
  { ref: "2.2", name: "Daily floor cleaning — all levels", category: "Cleaning", frequency: "Daily", evidence: [{ label: "Checklist", icon: "clipboard" }], applies: "2 sites", target: "100% of days", progress: 100, progressTone: "green" },
  { ref: "2.3", name: "Daily waste removal", category: "Waste", frequency: "Daily", evidence: [{ label: "Log", icon: "file" }], applies: "2 sites", target: "100% of days", progress: 100, progressTone: "green" },
  { ref: "2.4", name: "Kitchen wipe-down", category: "Hygiene", frequency: "Daily", evidence: [{ label: "Photo", icon: "camera" }], applies: "Canary Wharf", target: "100% of days", progress: 94, progressTone: "green" },
  { ref: "3.1", name: "Weekly deep clean — kitchens", category: "Deep clean", frequency: "Weekly", evidence: [{ label: "Photo", icon: "camera" }, { label: "Sign-off", icon: "shield" }], applies: "Canary Wharf", target: "4 per month", progress: 50, progressTone: "amber" },
  { ref: "3.2", name: "Monthly window cleaning (internal)", category: "Periodic", frequency: "Monthly", evidence: [{ label: "Photo", icon: "camera" }], applies: "2 sites", target: "1 per month", progress: 100, progressTone: "green" },
  { ref: "4.1", name: "Issues resolved within 24 h", category: "KPI", frequency: "Per issue", evidence: [{ label: "Sign-off", icon: "shield" }], applies: "2 sites", target: "≥ 95%", progress: 93, progressTone: "green" },
  { ref: "5.1", name: "Monthly client report", category: "Reporting", frequency: "Monthly", evidence: [{ label: "Document", icon: "file" }], applies: "Contract", target: "By 5th of month", progress: 100, progressTone: "green" },
];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function StatCard({ icon, label, value, copy }: { icon: IconName; label: string; value: string; copy: string }) {
  return <section className={styles.statCard}><div className={styles.statHeader}><span className={styles.statIcon}><Icon name={icon} size={20} /></span><span>{label}</span></div><strong>{value}</strong><small>{copy}</small></section>;
}

function EvidencePills({ items }: { items: Requirement["evidence"] }) {
  return <div className={styles.evidencePills}>{items.map((item) => <span className={styles.evidencePill} key={item.label}><Icon name={item.icon} size={12} />{item.label}</span>)}</div>;
}

type RequirementModalProps = { mode?: "add" | "edit"; initialRequirement?: Requirement; onClose: () => void; onSave: () => void; onArchive?: () => void };

function AddRequirementModal({ mode = "add", initialRequirement = requirements[0], onClose, onSave, onArchive }: RequirementModalProps) {
  const [requirement, setRequirement] = useState(initialRequirement.name);
  const [contractRef, setContractRef] = useState(`Schedule ${initialRequirement.ref}`);
  const [category, setCategory] = useState(initialRequirement.category);
  const [appliesTo, setAppliesTo] = useState(initialRequirement.applies === "2 sites" ? "All sites on this contract (2)" : initialRequirement.applies);
  const [frequency, setFrequency] = useState(initialRequirement.frequency);
  const [days, setDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const [evidence, setEvidence] = useState(initialRequirement.evidence.map((item) => item.label === "Sign-off" ? "Supervisor sign-off" : item.label === "Document" || item.label === "Log" ? "Log / document" : item.label));
  const [target, setTarget] = useState(initialRequirement.target);
  const [reportedToClient, setReportedToClient] = useState(mode === "edit" ? "Monthly report" : "Yes — include in client reports");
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

  const toggleDay = (day: string) => setDays((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day]);
  const toggleEvidence = (item: string) => setEvidence((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]);
  const selectOptions = {
    category: ["Hygiene", "Cleaning", "Waste", "Deep clean", "KPI", "Reporting"],
    appliesTo: ["All sites on this contract (2)", "Canary Wharf Tower", "Kingsway Offices"],
    reportedToClient: ["Yes — include in client reports", "No — keep internal"],
  };

  const renderSelect = (kind: "category" | "appliesTo" | "reportedToClient", label: string, value: string, setValue: (next: string) => void, ref: RefObject<HTMLDivElement | null>) => <div className={styles.modalFieldGroup}><span>{label}</span><div className={styles.modalSelectWrap} ref={ref}><button className={styles.modalFieldButton} type="button" aria-haspopup="listbox" aria-expanded={openSelect === kind} onClick={() => setOpenSelect((current) => current === kind ? null : kind)}><span>{value}</span><Icon name="chevron-down" size={18} /></button>{openSelect === kind ? <div className={styles.modalDropdown} role="listbox">{selectOptions[kind].map((option) => <button key={option} type="button" role="option" aria-selected={option === value} onClick={() => { setValue(option); setOpenSelect(null); }}>{option}</button>)}</div> : null}</div></div>;

  const evidenceOptions: { label: string; copy: string; icon: IconName }[] = [
    { label: "Photo", copy: "At least 1 per visit", icon: "camera" },
    { label: "Checklist", copy: "Inspection items", icon: "clipboard" },
    { label: "Supervisor sign-off", copy: "Must be verified", icon: "shield" },
    { label: "Log / document", copy: "Upload or log entry", icon: "file" },
  ];

  const isEdit = mode === "edit";
  return <div className={styles.modalScrim} role="presentation" onClick={onClose}><section className={styles.addModal} role="dialog" aria-modal="true" aria-labelledby="requirement-modal-title" onClick={(event) => event.stopPropagation()}>
    <header className={styles.modalHeader}><div><h2 id="requirement-modal-title">{isEdit ? `Edit requirement · ${initialRequirement.ref}` : "Add requirement"}</h2><p>{isEdit ? "Changes apply from today. Evidence already mapped stays linked, and the change is logged in the audit history." : "Copy the obligation from the contract, then choose what evidence proves it."}</p></div><button className={styles.modalClose} type="button" aria-label={`Close ${isEdit ? "edit" : "add"} requirement`} onClick={onClose}><span className={styles.desktopModalCloseIcon}><Icon name="x" size={18} /></span><span className={styles.mobileModalBackIcon}><Icon name="chevron-left" size={18} /></span></button></header>
    <div className={styles.modalBody}>
      <div className={styles.modalRow}><label className={styles.modalFieldGroup}><span>Requirement</span><input className={styles.modalField} value={requirement} onChange={(event) => setRequirement(event.target.value)} /></label><label className={`${styles.modalFieldGroup} ${styles.modalOptionalRef}`}><span>Contract ref (optional)</span><input className={styles.modalField} value={contractRef} onChange={(event) => setContractRef(event.target.value)} /></label></div>
      <div className={styles.modalRow}>{renderSelect("category", "Category", category, setCategory, categoryRef)}{renderSelect("appliesTo", "Applies to", appliesTo, setAppliesTo, appliesToRef)}</div>
      <div className={styles.modalGroup}><span className={styles.modalLabel}>Frequency</span><div className={styles.chipRow}>{["Daily", "Weekly", "Monthly", "Per visit", "Per issue"].map((option) => <button className={`${styles.choiceChip} ${frequency === option ? styles.choiceChipActive : ""}`} type="button" key={option} onClick={() => setFrequency(option)}>{option}</button>)}</div></div>
      <div className={styles.modalGroup}><span className={styles.modalLabel}>Required on</span><div className={styles.dayRow}>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <button className={`${styles.dayButton} ${days.includes(day) ? styles.dayActive : ""}`} type="button" key={day} onClick={() => toggleDay(day)}>{day}</button>)}</div></div>
      <div className={styles.modalGroup}><span className={styles.modalLabel}>Evidence that proves it</span><div className={styles.evidenceGrid}>{evidenceOptions.map((item) => { const selected = evidence.includes(item.label); return <button className={`${styles.evidenceOption} ${selected ? styles.evidenceOptionSelected : ""}`} type="button" key={item.label} onClick={() => toggleEvidence(item.label)}><span className={`${styles.checkbox} ${selected ? styles.checkboxSelected : ""}`}>{selected ? <Icon name="check" size={14} /> : null}</span><Icon name={item.icon} size={18} /><span><strong>{item.label}</strong><small>{item.copy}</small></span></button>; })}</div></div>
      <div className={`${styles.modalRow} ${styles.modalTargetRow}`}><label className={styles.modalFieldGroup}><span>Target / KPI</span><input className={styles.modalField} value={target} onChange={(event) => setTarget(event.target.value)} /></label>{renderSelect("reportedToClient", "Reported to client", reportedToClient, setReportedToClient, reportedToClientRef)}</div>
      <div className={styles.autoMapRule}><div className={styles.autoMapHeader}><Icon name="link" size={18} /><strong>Automatic mapping</strong><span /><button className={`${styles.toggle} ${autoMap ? styles.toggleOn : ""}`} type="button" aria-pressed={autoMap} onClick={() => setAutoMap((current) => !current)}><i /></button></div><p>When an operative records “Washroom inspection” at Canary Wharf Tower or Kingsway Offices, link it to this requirement.</p></div>
    </div>
    <footer className={`${styles.modalFooter} ${isEdit ? styles.modalFooterEdit : ""}`}>{isEdit ? <button className={styles.modalArchive} type="button" onClick={onArchive}><Icon name="x" size={16} />Archive requirement</button> : <span>Saved to the contract&apos;s requirement library</span>}<div><button className={styles.modalCancel} type="button" onClick={onClose}>Cancel</button><button className={styles.modalSave} type="button" onClick={onSave}>{isEdit ? "Save changes" : "Add requirement"}</button></div></footer>
  </section></div>;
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
];

const coverageRequirements = [
  { label: "2.1 Daily washroom inspection", value: 72, tone: "warning" },
  { label: "2.2 Daily floor cleaning", value: 100, tone: "success" },
  { label: "2.3 Daily waste removal", value: 100, tone: "success" },
  { label: "2.4 Kitchen wipe-down", value: 94, tone: "success" },
  { label: "3.1 Weekly deep clean — kitchens", value: 50, tone: "danger" },
  { label: "3.2 Monthly window cleaning", value: 100, tone: "success" },
  { label: "4.1 Issues resolved < 24h", value: 93, tone: "success" },
];

const coverageSites = [
  { label: "Canary Wharf Tower", value: 84, meta: "2 gaps · below target", tone: "warning" },
  { label: "Kingsway Offices", value: 95, meta: "1 gap · on target", tone: "success" },
];

function EvidenceCoverageView({ onNotice }: { onNotice: (message: string) => void }) {
  const [period, setPeriod] = useState("Last 8 weeks");
  const [periodOpen, setPeriodOpen] = useState(false);
  const periodRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!periodOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && periodRef.current?.contains(event.target)) return;
      setPeriodOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [periodOpen]);

  return <div className={styles.coverageView}>
    <div className={styles.coverageHeader}><div><h1>Evidence coverage</h1><p>Office cleaning 2025–27 · Meridian Facilities</p></div><div className={styles.coverageActions}><div className={styles.coveragePeriod} ref={periodRef}><button className={styles.coveragePeriodButton} type="button" aria-haspopup="listbox" aria-expanded={periodOpen} onClick={() => setPeriodOpen((current) => !current)}><Icon name="calendar" size={16} /><span>{period}</span><Icon name="chevron-down" size={16} /></button>{periodOpen ? <div className={styles.coveragePeriodMenu} role="listbox">{["Last 8 weeks", "This month", "Last 3 months"].map((option) => <button type="button" role="option" aria-selected={period === option} key={option} onClick={() => { setPeriod(option); setPeriodOpen(false); }}>{option}</button>)}</div> : null}</div><button className={styles.coverageBuildButton} type="button" onClick={() => onNotice("Report builder opened for Office cleaning 2025–27.")}><Icon name="file" size={16} />Build report</button></div></div>
    <section className={styles.coverageSummary} aria-label="Overall evidence coverage"><div className={styles.coverageSummaryCopy}><span className={styles.coverageOverline}>Overall coverage · Dec to date</span><strong>88%</strong><p>Target 95% · 214 of 243 required records verified</p></div><div className={styles.coverageChart}>{coverageHistory.map((item) => <div className={styles.coverageBar} key={item.label}><strong>{item.value}</strong><span className={`${styles.coverageBarFill} ${styles[`coverageBar${item.tone.charAt(0).toUpperCase()}${item.tone.slice(1)}`]}`} style={{ height: `${item.height}px` }} /><small>{item.label}</small></div>)}</div></section>
    <div className={styles.coverageColumns}><section className={styles.coverageCard}><div className={styles.coverageCardHeader}><div><h2>Coverage by requirement</h2><p>December to date</p></div></div><div className={styles.coverageRequirementList}>{coverageRequirements.map((item) => <div className={styles.coverageRequirementRow} key={item.label}><strong>{item.label}</strong><span className={styles.coverageProgress}><i className={styles[`coverageProgress${item.tone.charAt(0).toUpperCase()}${item.tone.slice(1)}`]} style={{ width: `${item.value}%` }} /></span><b className={item.tone === "danger" ? styles.coverageDangerText : ""}>{item.value}%</b></div>)}</div></section><section className={styles.coverageCard}><div className={styles.coverageCardHeader}><div><h2>By site</h2></div></div><div className={styles.coverageSiteList}>{coverageSites.map((item) => <div className={styles.coverageSiteRow} key={item.label}><div className={styles.coverageSiteLabel}><strong>{item.label}</strong><b>{item.value}%</b></div><span className={styles.coverageProgress}><i className={styles[`coverageProgress${item.tone.charAt(0).toUpperCase()}${item.tone.slice(1)}`]} style={{ width: `${item.value}%` }} /></span><small>{item.meta}</small></div>)}</div><div className={styles.coverageAssurance}><Icon name="shield" size={18} /><p>Every verified record in this view has photo, timestamp, user and supervisor sign-off.</p></div></section></div>
  </div>;
}

export default function ContractRequirementsPage() {
  const loading = useDemoLoading();
  const [activeTab, setActiveTab] = useState("Requirements (8)");
  const [openAction, setOpenAction] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [addRequirementOpen, setAddRequirementOpen] = useState(false);
  const [editRequirement, setEditRequirement] = useState<Requirement | null>(null);
  const actionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openAction) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && actionRef.current?.contains(event.target)) return;
      setOpenAction(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openAction]);

  const showNotice = (message: string) => {
    setNotice(message);
    setOpenAction(null);
    window.setTimeout(() => setNotice(""), 2200);
  };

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
      <header className={shell.topbar}><p className={shell.breadcrumb}>{activeTab === "Evidence coverage" ? "Contracts / Office cleaning 2025–27 / Evidence coverage" : "Contracts / Office cleaning 2025–27"}</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="contractRequirements" /> : activeTab === "Evidence coverage" ? <>{notice ? <div className={styles.notice} role="status">{notice}</div> : null}<EvidenceCoverageView onNotice={showNotice} /></> : <>
          <div className={styles.contractHeader}><div className={styles.contractIdentity}><span className={styles.contractIcon}><Icon name="contract" size={26} /></span><div><div className={styles.titleRow}><h1>Office cleaning 2025–27</h1><span className={styles.activeBadge}><i />Active</span></div><p>Meridian Facilities Ltd · MF-2025-014 · 1 Apr 2025 – 31 Mar 2027 · Monthly reports</p></div></div><div className={styles.headerActions}><Link className={styles.editButton} href="/admin/contracts/new"><Icon name="file" size={18} />Edit contract</Link><Link className={styles.buildButton} href="/admin/reports"><Icon name="file" size={18} />Build report</Link></div></div>
          <div className={styles.tabs} role="tablist" aria-label="Contract sections">{["Requirements (8)", "Evidence coverage", "Missing evidence (3)", "Documents", "Reports"].map((tab) => tab === "Missing evidence (3)" ? <Link className={styles.tabLink} href="/admin/contracts/missing-evidence" key={tab}>{tab}</Link> : <button className={activeTab === tab ? styles.activeTab : ""} key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div>
          <div className={styles.statsGrid}><StatCard icon="target" label="Coverage this month" value="88%" copy="Target 95%" /><StatCard icon="clipboard" label="Requirements" value="8" copy="6 daily · 1 weekly · 1 monthly" /><StatCard icon="link" label="Mapped evidence" value="214" copy="Auto 201 · manual 13" /><StatCard icon="alert" label="Missing evidence" value="3" copy="Fix before 31 Dec report" /></div>
          <div className={styles.libraryHeader}><div><h2>Requirement library</h2><p>What this contract asks you to prove, and the evidence that proves it.</p></div><div className={styles.libraryActions}><button className={styles.outlineButton} type="button" onClick={() => showNotice("Template import is ready for this contract.")}>Import from template</button><button className={styles.primaryButton} type="button" onClick={() => setAddRequirementOpen(true)}><Icon name="plus" size={18} />Add requirement</button></div></div>
          {notice ? <div className={styles.notice} role="status">{notice}</div> : null}
          <div className={styles.tableScroll}><section className={styles.requirementsTable} aria-label="Contract requirements"><div className={styles.tableHeader}><span>REF</span><span>Requirement</span><span>Frequency</span><span>Evidence required</span><span>Applies to</span><span>Target</span><span>This month</span><span aria-hidden="true" /></div>{requirements.map((item) => <div className={styles.tableRow} key={item.ref}><span className={styles.ref}>{item.ref}</span><span className={styles.requirementCell}>{item.ref === "2.1" ? <Link className={styles.requirementLink} href="/admin/contracts/new/requirements/2-1"><strong>{item.name}</strong><small>{item.category}</small></Link> : <><strong>{item.name}</strong><small>{item.category}</small></>}</span><span>{item.frequency}</span><EvidencePills items={item.evidence} /><span>{item.applies}</span><span>{item.target}</span><span className={styles.progressCell}><span className={styles.progressLine}><i className={item.progressTone === "amber" ? styles.progressAmber : styles.progressGreen} style={{ width: `${item.progress}%` }} /></span><strong>{item.progress}%</strong></span><span className={styles.rowAction} ref={openAction === item.ref ? actionRef : undefined}><button type="button" aria-label={`Actions for ${item.name}`} aria-expanded={openAction === item.ref} onClick={() => setOpenAction((current) => current === item.ref ? null : item.ref)}><Icon name="more" size={18} /></button>{openAction === item.ref ? <div className={styles.actionMenu} role="menu"><button type="button" onClick={() => { setEditRequirement(item); setOpenAction(null); }}>Edit requirement</button><button type="button" onClick={() => showNotice(`Duplicated ${item.name}`)}>Duplicate</button><button className={styles.destructive} type="button" onClick={() => showNotice(`Removed ${item.name}`)}>Delete</button></div> : null}</span></div>)}</section></div>
        </>}
      </div>
      {addRequirementOpen ? <AddRequirementModal onClose={() => setAddRequirementOpen(false)} onSave={() => { setAddRequirementOpen(false); showNotice("Requirement added to the library."); }} /> : null}
      {editRequirement ? <AddRequirementModal mode="edit" initialRequirement={editRequirement} onClose={() => setEditRequirement(null)} onSave={() => { setEditRequirement(null); showNotice("Requirement changes saved."); }} onArchive={() => { setEditRequirement(null); showNotice("Requirement archived."); }} /> : null}
    </section>
    <MobileFooter active="contracts" />
  </main>;
}
