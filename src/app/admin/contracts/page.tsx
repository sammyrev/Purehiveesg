/* eslint-disable @next/next/no-img-element -- The app shell uses local Figma-exported SVG assets. */
"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "check-circle" | "chevron-down" | "clipboard" | "contract" | "file" | "grid" | "logout" | "message" | "more" | "plus" | "search" | "settings" | "sites" | "team";
type ContractStatus = "active" | "draft" | "ended";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  "check-circle": <path d="M20 11.2A8 8 0 1 1 17.6 5M20 4v6h-6m-8 2 4 4 7-8" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="2.4" />,
  plus: <path d="M12 5v14M5 12h14" />,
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

const contracts = [
  { id: "MF-2025-014", name: "Office cleaning 2025–27", client: "Meridian Facilities", sites: 2, requirements: 8, nextReport: "31 Dec", coverage: 88, missing: "3 requirements missing evidence", status: "active" as ContractStatus },
  { id: "LE-CL-332", name: "School cleaning — Lambeth", client: "Lambeth Education", sites: 3, requirements: 11, nextReport: "31 Dec", coverage: 71, missing: "4 requirements missing evidence", status: "active" as ContractStatus },
  { id: "NHSPS-8812", name: "Clinical cleaning", client: "NHS Property Services", sites: 1, requirements: 14, nextReport: "15 Dec", coverage: 96, missing: "All requirements evidenced", status: "active" as ContractStatus },
  { id: "IH-2024-07", name: "Residential common areas", client: "Islington Homes", sites: 2, requirements: 6, nextReport: "31 Dec", coverage: 93, missing: "1 requirement missing evidence", status: "active" as ContractStatus },
  { id: "NRL-221", name: "Retail park cleaning", client: "Northgate Retail Ltd", sites: 1, requirements: 5, nextReport: "31 Dec", coverage: 100, missing: "All requirements evidenced", status: "active" as ContractStatus },
  { id: "RIVERSIDE-DRAFT", name: "Riverside — tender draft", client: "Riverside Estates", sites: 1, requirements: 3, nextReport: "—", coverage: 0, missing: "Draft — add requirements to start tracking", status: "draft" as ContractStatus },
];

const filterOptions: Array<{ key: "active" | "draft" | "ended"; label: string }> = [
  { key: "active", label: "Active · 5" },
  { key: "draft", label: "Draft · 1" },
  { key: "ended", label: "Ended · 2" },
];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function ContractCard({ contract }: { contract: (typeof contracts)[number] }) {
  const complete = contract.coverage >= 95;
  return <Link className={styles.contractCard} href={`/admin/contracts/${contract.id}`} aria-label={`Open ${contract.name} contract`}>
    <div className={styles.contractHeader}>
      <span className={styles.contractIcon}><img src="/assets/site-detail/contract.svg" alt="" /></span>
      <span className={styles.contractTitle}><strong>{contract.name}</strong><small>{contract.client} · {contract.id === "RIVERSIDE-DRAFT" ? "—" : contract.id}</small></span>
      <span className={`${styles.statusBadge} ${contract.status === "draft" ? styles.statusDraft : styles.statusActive}`}><i />{contract.status === "draft" ? "Draft" : "Active"}</span>
    </div>
    <div className={styles.contractStats}><span><small>Sites</small><strong>{contract.sites}</strong></span><span><small>Requirements</small><strong>{contract.requirements}</strong></span><span><small>Next report</small><strong>{contract.nextReport}</strong></span></div>
    <div className={styles.coverage}><div><small>Evidence coverage · this month</small><strong>{contract.coverage}%</strong></div><span className={styles.progressTrack}><i className={contract.coverage === 0 ? styles.progressDanger : complete ? styles.progressSuccess : styles.progressWarning} style={{ width: `${Math.max(contract.coverage, contract.coverage === 0 ? 1 : 0)}%` }} /></span></div>
    <div className={`${styles.contractNotice} ${complete ? styles.noticeSuccess : contract.status === "draft" ? styles.noticeDraft : styles.noticeDanger}`}><Icon name={complete ? "check-circle" : "alert"} size={16} /><span>{contract.missing}</span></div>
  </Link>;
}

function MobileContractCard({ contract }: { contract: (typeof contracts)[number] }) {
  const complete = contract.coverage >= 95;
  return <Link className={styles.mobileContractCard} href={`/admin/contracts/${contract.id}`} aria-label={`Open ${contract.name} contract`}>
    <div className={styles.mobileContractHeader}>
      <span className={styles.mobileContractIcon}><img src="/assets/site-detail/contract.svg" alt="" /></span>
      <span className={styles.mobileContractTitle}><strong>{contract.name}</strong><small>{contract.client} · {contract.sites} {contract.sites === 1 ? "site" : "sites"}</small></span>
      <span className={`${styles.statusBadge} ${contract.status === "draft" ? styles.statusDraft : styles.statusActive}`}><i />{contract.status === "draft" ? "Draft" : "Active"}</span>
    </div>
    <div className={styles.mobileCoverage}><span className={styles.progressTrack}><i className={contract.coverage === 0 ? styles.progressDanger : complete ? styles.progressSuccess : styles.progressWarning} style={{ width: `${Math.max(contract.coverage, contract.coverage === 0 ? 1 : 0)}%` }} /></span><strong>{contract.coverage}%</strong></div>
    <div className={`${styles.contractNotice} ${complete ? styles.noticeSuccess : contract.status === "draft" ? styles.noticeDraft : styles.noticeDanger}`}><Icon name={complete ? "check-circle" : "alert"} size={14} /><span>{contract.missing}</span></div>
  </Link>;
}

export default function ContractsPage() {
  const loading = useDemoLoading();
  const [filter, setFilter] = useState<"all" | "active" | "draft" | "ended">("all");
  const [query, setQuery] = useState("");
  const visibleContracts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return contracts.filter((contract) => {
      const matchesFilter = filter === "all" || contract.status === filter;
      const matchesQuery = !normalizedQuery || [contract.name, contract.client, contract.id].some((value) => value.toLowerCase().includes(normalizedQuery));
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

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
      <header className={shell.topbar}><p className={shell.breadcrumb}>Contracts</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="contracts" /> : <>
          <header className={styles.mobileContractsHeader}>
            <span className={styles.mobileHeaderSpacer} aria-hidden="true" />
            <h1>Contracts</h1>
            <button type="button" aria-label="More contract options"><Icon name="more" size={20} /></button>
          </header>
          <div className={styles.mobileContractControls}>
            <div className={styles.mobileFilterChips}>{filterOptions.map((option) => <button className={`${styles.filterChip} ${(filter === "all" ? option.key === "active" : filter === option.key) ? styles.filterChipActive : ""}`} key={option.key} type="button" onClick={() => setFilter((current) => current === option.key ? "all" : option.key)}>{option.label}</button>)}</div>
          </div>
          <div className={styles.mobileContractList}>{visibleContracts.map((contract) => <MobileContractCard contract={contract} key={contract.id} />)}{visibleContracts.length === 0 ? <div className={styles.emptyState}>No contracts match your search.</div> : null}</div>
          <div className={styles.pageHeader}><div><h1>Contracts</h1><p>Client contracts and the evidence each one requires.</p></div><Link className={styles.primaryButton} href="/admin/contracts/new"><Icon name="plus" size={18} />New contract</Link></div>
          <div className={styles.filters}><div className={styles.filterChips}>{filterOptions.map((option) => <button className={`${styles.filterChip} ${(filter === "all" ? option.key === "active" : filter === option.key) ? styles.filterChipActive : ""}`} key={option.key} type="button" onClick={() => setFilter((current) => current === option.key ? "all" : option.key)}>{option.label}</button>)}</div><span className={styles.filterSpacer} /><label className={styles.contractSearch}><Icon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search contracts" aria-label="Search contracts" /></label></div>
          <div className={styles.contractGrid}>{visibleContracts.map((contract) => <ContractCard contract={contract} key={contract.id} />)}{visibleContracts.length === 0 ? <div className={styles.emptyState}>No contracts match your search.</div> : null}</div>
        </>}
      </div>
    </section>
    <Link className={styles.mobileNewContract} href="/admin/contracts/new"><Icon name="plus" size={18} />New contract</Link>
    <MobileFooter active="contracts" />
  </main>;
}
