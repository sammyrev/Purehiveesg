/* eslint-disable @next/next/no-img-element -- The app shell uses local Figma-exported SVG assets. */
"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../../../dashboard/page.module.css";
import styles from "../page.module.css";

type IconName = "activity" | "alert" | "bell" | "check" | "chevron-down" | "chevron-left" | "clipboard" | "contract" | "file" | "grid" | "logout" | "message" | "settings" | "sites" | "team";
type PeriodKey = "This week" | "Last month" | "This month" | "Last quarter" | "Custom";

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
const periodOptions: PeriodKey[] = ["This week", "Last month", "This month", "Last quarter", "Custom"];
const presetDates: Partial<Record<PeriodKey, [string, string]>> = {
  "This week": ["1 Dec 2025", "7 Dec 2025"],
  "Last month": ["1 Nov 2025", "30 Nov 2025"],
  "This month": ["1 Dec 2025", "31 Dec 2025"],
  "Last quarter": ["1 Oct 2025", "31 Dec 2025"],
};

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function SummaryRow({ label, value, complete }: { label: string; value: string; complete?: boolean }) {
  return <div className={styles.summaryRow}><span className={`${styles.summaryMark} ${complete ? styles.summaryMarkComplete : ""}`}>{complete ? <Icon name="check" size={12} /> : null}</span><span className={styles.summaryCopy}><small>{label}</small><strong className={!complete ? styles.summaryMuted : ""}>{value}</strong></span></div>;
}

export default function GenerateReportSelectPeriodPage() {
  const loading = useDemoLoading();
  const router = useRouter();
  const [selectedSite] = useState(() => typeof window === "undefined" ? "Canary Wharf Tower" : new URLSearchParams(window.location.search).get("site") ?? "Canary Wharf Tower");
  const [selectedContract] = useState(() => typeof window === "undefined" ? "Office cleaning 2025–27" : new URLSearchParams(window.location.search).get("contract") ?? "Office cleaning 2025–27");
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>("Last month");
  const [from, setFrom] = useState("1 Nov 2025");
  const [to, setTo] = useState("30 Nov 2025");
  const [notice, setNotice] = useState("");
  const periodLabel = (() => {
    const fromParts = from.split(" ");
    const toParts = to.split(" ");
    if (fromParts.length === 3 && toParts.length === 3 && fromParts[1] === toParts[1] && fromParts[2] === toParts[2]) return `${fromParts[0]}–${toParts[0]} ${toParts[1]} ${toParts[2]}`;
    return `${from}–${to}`;
  })();

  const choosePeriod = (period: PeriodKey) => {
    setSelectedPeriod(period);
    const dates = presetDates[period];
    if (dates) {
      setFrom(dates[0]);
      setTo(dates[1]);
    }
    setNotice("");
  };

  const continueToNextStep = () => {
    router.push(`/admin/reports/new/contents?site=${encodeURIComponent(selectedSite)}&contract=${encodeURIComponent(selectedContract)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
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
        {loading ? <DemoSkeleton variant="reportSelectPeriod" /> : <>
          <header className={styles.mobileReportHeader}><button type="button" aria-label="Back to contract selection" onClick={() => router.push(`/admin/reports/new/contract?site=${encodeURIComponent(selectedSite)}`)}><Icon name="chevron-left" size={18} /></button><h1>Generate report</h1><span aria-hidden="true" /></header>
          <div className={styles.mobileStepProgress}><div><strong>Period</strong><small>Step 3 of 4</small></div><div className={styles.mobileProgressBars}><i className={styles.mobileProgressActive} /><i className={styles.mobileProgressActive} /><i className={styles.mobileProgressActive} /><i /></div></div>
          <div className={styles.reportLayout}>
          <nav className={styles.steps} aria-label="Report setup steps">
            <div className={`${styles.step} ${styles.stepComplete}`}><span><Icon name="check" size={14} /></span><span><small>Step 1</small><strong>Site</strong></span></div>
            <div className={`${styles.step} ${styles.stepComplete}`}><span><Icon name="check" size={14} /></span><span><small>Step 2</small><strong>Contract</strong></span></div>
            <div className={`${styles.step} ${styles.stepActive}`}><span>3</span><span><small>Step 3</small><strong>Reporting period</strong></span></div>
            <div className={styles.step}><span>4</span><span><small>Step 4</small><strong>Report contents</strong></span></div>
          </nav>
          <section className={styles.stepBody}>
            <div className={styles.stepIntro}><h1><span className={styles.desktopCopy}>Choose the reporting period</span><span className={styles.mobileCopy}>Which period?</span></h1><p><span className={styles.desktopCopy}>Defaults to the contract&apos;s reporting frequency (monthly).</span><span className={styles.mobileCopy}>Defaults to monthly for this contract.</span></p></div>
            <div className={styles.periodChips} role="group" aria-label="Reporting period presets">{periodOptions.map((period) => <button className={`${styles.periodChip} ${selectedPeriod === period ? styles.periodChipActive : ""} ${period === "Custom" ? styles.customPeriodChip : ""}`} key={period} type="button" aria-pressed={selectedPeriod === period} onClick={() => choosePeriod(period)}><span className={styles.desktopCopy}>{period}</span><span className={styles.mobileCopy}>{period === "Last quarter" ? "Quarter" : period}</span></button>)}</div>
            <div className={styles.dateRow}><div className={styles.dateField}><label htmlFor="report-from">From</label><input id="report-from" value={from} onChange={(event) => { setFrom(event.target.value); setSelectedPeriod("Custom"); setNotice(""); }} /></div><div className={styles.dateField}><label htmlFor="report-to">To</label><input id="report-to" value={to} onChange={(event) => { setTo(event.target.value); setSelectedPeriod("Custom"); setNotice(""); }} /></div></div>
            <div className={styles.periodAlert}><img src="/assets/dashboard/drawer-shield.svg" alt="" width="20" height="20" /><div className={styles.periodAlertCopy}><strong><span className={styles.desktopCopy}>November: 96% of required evidence is verified</span><span className={styles.mobileCopy}>96% verified in November</span></strong><p><span className={styles.desktopCopy}>2 gaps have explanations and will be shown in the report as “Not required — site closed”.</span><span className={styles.mobileCopy}>2 gaps have explanations and will be shown.</span></p></div></div>
            <div className={styles.mobileSelectedContext}><Icon name="file" size={13} />Canary Wharf · {selectedContract}</div>
            <div className={styles.contractActions}><button className={styles.backButton} type="button" onClick={() => router.push(`/admin/reports/new/contract?site=${encodeURIComponent(selectedSite)}`)}>Back</button><button className={styles.continueButton} type="button" onClick={continueToNextStep}>Continue</button></div>
            {notice ? <p className={styles.notice} role="status">{notice}</p> : null}
          </section>
          <aside className={styles.summary}><h2>Your report</h2><SummaryRow label="Site" value={selectedSite} complete /><SummaryRow label="Contract" value={selectedContract} complete /><SummaryRow label="Period" value={periodLabel} complete /><SummaryRow label="Contents" value="Not chosen" /></aside>
          </div>
          <div className={styles.mobileStepFooter}><button className={styles.mobilePrimaryButton} type="button" onClick={continueToNextStep}>Continue</button></div>
        </>}
      </div>
    </section>
  </main>;
}
