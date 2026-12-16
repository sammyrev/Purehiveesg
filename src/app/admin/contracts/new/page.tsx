/* eslint-disable @next/next/no-img-element -- The app shell uses local Figma-exported SVG assets. */
"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "chevron-down" | "clipboard" | "contract" | "file" | "grid" | "logout" | "message" | "plus" | "search" | "settings" | "sites" | "team" | "upload" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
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
const clientOptions = ["Meridian Facilities Ltd", "NHS Property Services", "Lambeth Education", "Riverside Estates"];
const siteOptions = ["Harbour Medical Centre", "One Riverside", "St Anne's School", "Elm Court Housing"];
const frequencyOptions = ["Weekly", "Monthly", "Quarterly", "Custom"];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

export default function NewContractPage() {
  const loading = useDemoLoading();
  const [contractName, setContractName] = useState("Office cleaning 2025–27");
  const [client, setClient] = useState("Meridian Facilities Ltd");
  const [clientReference, setClientReference] = useState("MF-2025-014");
  const [startDate, setStartDate] = useState("01 Apr 2025");
  const [endDate, setEndDate] = useState("31 Mar 2027");
  const [sites, setSites] = useState(["Canary Wharf Tower", "Kingsway Offices"]);
  const [frequency, setFrequency] = useState("Monthly");
  const [contact, setContact] = useState("facilities@meridianfm.co.uk");
  const [openDropdown, setOpenDropdown] = useState<"client" | "site" | null>(null);
  const [fileName, setFileName] = useState("");
  const clientDropdownRef = useRef<HTMLDivElement | null>(null);
  const siteDropdownRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mobileClientDropdownRef = useRef<HTMLDivElement | null>(null);
  const mobileSiteDropdownRef = useRef<HTMLDivElement | null>(null);
  const mobileFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!openDropdown) return;
    const handlePointerDown = (event: PointerEvent) => {
      const dropdownRef = openDropdown === "client" ? clientDropdownRef : siteDropdownRef;
      const mobileDropdownRef = openDropdown === "client" ? mobileClientDropdownRef : mobileSiteDropdownRef;
      if (event.target instanceof Node && (dropdownRef.current?.contains(event.target) || mobileDropdownRef.current?.contains(event.target))) return;
      setOpenDropdown(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openDropdown]);

  const availableSites = siteOptions.filter((site) => !sites.includes(site));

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
    <section className={`${shell.main} ${styles.contractMain}`}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Contracts / New contract</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="contractCreate" /> : <>
          <div className={styles.desktopContractCreateView}>
          <div className={styles.pageHeader}><div><h1>New contract</h1><p>Step 1 of 2 — contract details. You&apos;ll add requirements next.</p></div><div className={styles.headerActions}><Link className={styles.cancelButton} href="/admin/contracts">Cancel</Link><Link className={styles.saveButton} href="/admin/contracts/new/requirements">Save &amp; add requirements</Link></div></div>
          <form className={styles.formLayout} onSubmit={(event) => event.preventDefault()}>
            <section className={styles.formCard}>
              <h2>Contract details</h2>
              <label className={styles.formGroup}><span>Contract name</span><input className={styles.field} value={contractName} onChange={(event) => setContractName(event.target.value)} /></label>
              <div className={styles.formRow}>
                <div className={styles.formGroup}><span>Client</span><div className={styles.dropdownWrap} ref={clientDropdownRef}><button className={styles.fieldButton} type="button" aria-haspopup="listbox" aria-expanded={openDropdown === "client"} onClick={() => setOpenDropdown((current) => current === "client" ? null : "client")}><span>{client}</span><Icon name="chevron-down" size={16} /></button>{openDropdown === "client" ? <div className={styles.dropdownMenu} role="listbox">{clientOptions.map((option) => <button key={option} type="button" role="option" aria-selected={option === client} onClick={() => { setClient(option); setOpenDropdown(null); }}>{option}</button>)}</div> : null}</div></div>
                <label className={styles.formGroup}><span>Client contract reference</span><input className={styles.field} value={clientReference} onChange={(event) => setClientReference(event.target.value)} /></label>
              </div>
              <div className={styles.formRow}><label className={styles.formGroup}><span>Start date</span><input className={styles.field} value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label><label className={styles.formGroup}><span>End date</span><input className={styles.field} value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label></div>
              <div className={styles.formGroup}><span>Sites covered</span><div className={styles.chipRow}>{sites.map((site) => <span className={styles.siteChip} key={site}>{site}<button type="button" aria-label={`Remove ${site}`} onClick={() => setSites((current) => current.filter((item) => item !== site))}><Icon name="x" size={14} /></button></span>)}<div className={styles.sitePicker} ref={siteDropdownRef}><button className={styles.addSiteButton} type="button" onClick={() => setOpenDropdown((current) => current === "site" ? null : "site")}><Icon name="plus" size={14} />Add site</button>{openDropdown === "site" ? <div className={styles.dropdownMenu} role="listbox">{availableSites.length > 0 ? availableSites.map((site) => <button key={site} type="button" role="option" aria-selected="false" onClick={() => { setSites((current) => [...current, site]); setOpenDropdown(null); }}>{site}</button>) : <span className={styles.noOptions}>All available sites added</span>}</div> : null}</div></div></div>
              <div className={styles.formGroup}><span>Client reporting frequency</span><div className={styles.frequencyRow}>{frequencyOptions.map((option) => <button className={`${styles.frequencyChip} ${frequency === option ? styles.frequencyActive : ""}`} key={option} type="button" onClick={() => setFrequency(option)}>{option}</button>)}</div></div>
              <label className={styles.formGroup}><span>Client contact for reports</span><input className={styles.field} type="email" value={contact} onChange={(event) => setContact(event.target.value)} /><small>Reports can be shared with this address</small></label>
            </section>
            <aside className={styles.asideStack}>
              <section className={styles.uploadCard}><span className={styles.uploadIcon}><Icon name="upload" size={24} /></span><h2>Upload the contract or specification</h2><p>PDF or Word, up to 20 MB. Kept with the contract for audits — we don&apos;t read it automatically in the pilot.</p><input ref={fileInputRef} className={styles.fileInput} type="file" accept=".pdf,.doc,.docx" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")} />{fileName ? <small className={styles.fileName}>{fileName}</small> : null}<button className={styles.chooseButton} type="button" onClick={() => fileInputRef.current?.click()}>{fileName ? "Replace file" : "Choose file"}</button></section>
              <section className={styles.nextCard}><h2>What happens next?</h2>{["Add requirements from the contract (e.g. “Daily washroom inspection”).", "Choose what evidence proves each one — photo, checklist, log, supervisor sign-off.", "Evidence recorded on site is mapped to them automatically."].map((step, index) => <div className={styles.nextRow} key={step}><span>{index + 1}</span><p>{step}</p></div>)}</section>
            </aside>
          </form>
          </div>
          <div className={styles.mobileContractCreateView}>
            <header className={styles.mobileContractHeader}><Link className={styles.mobileBackButton} href="/admin/contracts" aria-label="Back to contracts"><img src="/assets/contracts/chevron-left.svg" alt="" /></Link><h1>New contract</h1><span className={styles.mobileHeaderSpacer} /></header>
            <div className={styles.mobileContractBody}>
              <p className={styles.mobileStep}>Step 1 of 2 · Contract details</p>
              <form className={styles.mobileContractForm} onSubmit={(event) => event.preventDefault()}>
                <label className={styles.formGroup}><span>Contract name</span><input className={styles.field} value={contractName} onChange={(event) => setContractName(event.target.value)} /></label>
                <div className={styles.formGroup}><span>Client</span><div className={`${styles.dropdownWrap} ${styles.mobileDropdownWrap}`} ref={mobileClientDropdownRef}><button className={styles.fieldButton} type="button" aria-haspopup="listbox" aria-expanded={openDropdown === "client"} onClick={() => setOpenDropdown((current) => current === "client" ? null : "client")}><span>{client}</span><img src="/assets/contracts/chevron-down.svg" alt="" /></button>{openDropdown === "client" ? <div className={styles.dropdownMenu} role="listbox">{clientOptions.map((option) => <button key={option} type="button" role="option" aria-selected={option === client} onClick={() => { setClient(option); setOpenDropdown(null); }}>{option}</button>)}</div> : null}</div></div>
                <label className={styles.formGroup}><span>Client reference</span><input className={styles.field} value={clientReference} onChange={(event) => setClientReference(event.target.value)} /></label>
                <div className={`${styles.formRow} ${styles.mobileDateRow}`}><label className={styles.formGroup}><span>Start</span><input className={styles.field} value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label><label className={styles.formGroup}><span>End</span><input className={styles.field} value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label></div>
                <div className={styles.formGroup}><span>Sites covered</span><div className={`${styles.chipRow} ${styles.mobileSiteChipRow}`}>{sites.map((site) => <span className={styles.siteChip} key={site}>{site}<button type="button" aria-label={`Remove ${site}`} onClick={() => setSites((current) => current.filter((item) => item !== site))}><Icon name="x" size={14} /></button></span>)}<div className={styles.sitePicker} ref={mobileSiteDropdownRef}><button className={styles.addSiteButton} type="button" onClick={() => setOpenDropdown((current) => current === "site" ? null : "site")}><Icon name="plus" size={14} />Add</button>{openDropdown === "site" ? <div className={styles.dropdownMenu} role="listbox">{availableSites.length > 0 ? availableSites.map((site) => <button key={site} type="button" role="option" aria-selected="false" onClick={() => { setSites((current) => [...current, site]); setOpenDropdown(null); }}>{site}</button>) : <span className={styles.noOptions}>All available sites added</span>}</div> : null}</div></div></div>
                <div className={styles.formGroup}><span>Reporting frequency</span><div className={styles.frequencyRow}>{frequencyOptions.slice(0, 3).map((option) => <button className={`${styles.frequencyChip} ${frequency === option ? styles.frequencyActive : ""}`} key={option} type="button" onClick={() => setFrequency(option)}>{option}</button>)}</div></div>
                <section className={`${styles.uploadCard} ${styles.mobileUploadCard}`}><span className={styles.uploadIcon}><img src="/assets/contracts/upload.svg" alt="" /></span><div><h2>Upload contract (optional)</h2><p>PDF or Word, kept for audits</p></div><input ref={mobileFileInputRef} className={styles.fileInput} type="file" accept=".pdf,.doc,.docx" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")} />{fileName ? <small className={styles.fileName}>{fileName}</small> : null}<button className={styles.chooseButton} type="button" onClick={() => mobileFileInputRef.current?.click()}>{fileName ? "Replace file" : "Choose file"}</button></section>
              </form>
            </div>
            <div className={styles.mobileBottomAction}><Link className={styles.mobileSaveButton} href="/admin/contracts/new/requirements">Save &amp; add requirements</Link></div>
          </div>
        </>}
      </div>
    </section>
  </main>;
}
