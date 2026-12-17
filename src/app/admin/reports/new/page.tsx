/* eslint-disable @next/next/no-img-element -- The app shell uses local Figma-exported SVG assets. */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "check" | "chevron-down" | "chevron-left" | "clipboard" | "contract" | "file" | "grid" | "logout" | "message" | "search" | "settings" | "sites" | "team";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m14 5-7 7 7 7" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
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
  { label: "Reports", icon: "file" as IconName, href: "/admin/reports" },
];
const workspaceNav = [
  { label: "Audit history", icon: "activity" as IconName, href: "/admin/audit-history" },
  { label: "Team & roles", icon: "team" as IconName, href: "/admin/team" },
  { label: "Settings", icon: "settings" as IconName },
];

const siteOptions = [
  { name: "All sites on a contract", detail: "Choose the contract next", mobileDetail: "Choose the contract next", coverage: "", tone: "neutral" },
  { name: "Canary Wharf Tower", detail: "Meridian Facilities · 2 contracts", mobileDetail: "Meridian · 84% coverage", coverage: "84% coverage", tone: "warning" },
  { name: "Kingsway Offices", detail: "Meridian Facilities · 1 contract", mobileDetail: "Meridian · 95% coverage", coverage: "95% coverage", tone: "success" },
  { name: "Harbour Medical Centre", detail: "NHS Property Services · 1 contract", mobileDetail: "NHS PS · 96% coverage", coverage: "96% coverage", tone: "success" },
  { name: "St Anne's School", detail: "Lambeth Education · 1 contract", mobileDetail: "Lambeth · 62% coverage", coverage: "62% coverage", tone: "danger" },
] as const;

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function SummaryRow({ label, value, complete }: { label: string; value: string; complete?: boolean }) {
  return <div className={styles.summaryRow}><span className={`${styles.summaryMark} ${complete ? styles.summaryMarkComplete : ""}`}>{complete ? <Icon name="check" size={12} /> : null}</span><span className={styles.summaryCopy}><small>{label}</small><strong className={!complete ? styles.summaryMuted : ""}>{value}</strong></span></div>;
}

export default function GenerateReportSelectSitePage() {
  const loading = useDemoLoading();
  const router = useRouter();
  const [selectedSite, setSelectedSite] = useState("Canary Wharf Tower");

  const continueToNextStep = () => {
    router.push(`/admin/reports/new/contract?site=${encodeURIComponent(selectedSite)}`);
  };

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
      <header className={shell.topbar}><p className={shell.breadcrumb}>Reports / Generate report</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="reportSelectSite" /> : <>
          <header className={styles.mobileReportHeader}><button type="button" aria-label="Back to Reports" onClick={() => router.push("/admin/reports")}><Icon name="chevron-left" size={18} /></button><h1>Generate report</h1><span aria-hidden="true" /></header>
          <div className={styles.mobileStepProgress}><div><strong>Site</strong><small>Step 1 of 4</small></div><div className={styles.mobileProgressBars}><i className={styles.mobileProgressActive} /><i /><i /><i /></div></div>
          <div className={styles.reportLayout}>
          <nav className={styles.steps} aria-label="Report setup steps">
            <div className={`${styles.step} ${styles.stepActive}`}><span>1</span><span><small>Step 1</small><strong>Site</strong></span></div>
            <div className={styles.step}><span>2</span><span><small>Step 2</small><strong>Contract</strong></span></div>
            <div className={styles.step}><span>3</span><span><small>Step 3</small><strong>Reporting period</strong></span></div>
            <div className={styles.step}><span>4</span><span><small>Step 4</small><strong>Report contents</strong></span></div>
          </nav>
          <section className={styles.stepBody}>
            <div className={styles.stepIntro}><h1><span className={styles.desktopCopy}>Which site is this report for?</span><span className={styles.mobileCopy}>Which site?</span></h1><p><span className={styles.desktopCopy}>Pick one site, or all sites on a contract.</span><span className={styles.mobileCopy}>Pick one site, or all sites on a contract.</span></p></div>
            <div className={styles.options} role="radiogroup" aria-label="Report site">
              {siteOptions.map((site) => <button className={`${styles.option} ${selectedSite === site.name ? styles.optionSelected : ""}`} key={site.name} type="button" role="radio" aria-checked={selectedSite === site.name} onClick={() => setSelectedSite(site.name)}><span className={`${styles.radio} ${selectedSite === site.name ? styles.radioSelected : ""}`}>{selectedSite === site.name ? <i /> : null}</span><span className={styles.optionCopy}><strong>{site.name}</strong><small><span className={styles.desktopCopy}>{site.detail}</span><span className={styles.mobileCopy}>{site.mobileDetail}</span></small></span>{site.coverage ? <span className={`${styles.coverage} ${styles[`coverage${site.tone[0].toUpperCase()}${site.tone.slice(1)}`]}`}><i />{site.coverage}</span> : null}</button>)}
            </div>
            <div className={styles.continueRow}><button className={styles.continueButton} type="button" onClick={continueToNextStep}>Continue</button></div>
          </section>
          <aside className={styles.summary}><h2>Your report</h2><SummaryRow label="Site" value={selectedSite} complete /><SummaryRow label="Contract" value="Not chosen" /><SummaryRow label="Period" value="Not chosen" /><SummaryRow label="Contents" value="Not chosen" /></aside>
          </div>
          <div className={styles.mobileStepFooter}><button className={styles.mobilePrimaryButton} type="button" onClick={continueToNextStep}>Continue</button></div>
        </>}
      </div>
    </section>
  </main>;
}
