/* eslint-disable @next/next/no-img-element -- The brand mark is a local SVG export shared with the auth flow. */
"use client";

import Link from "next/link";
import { Fragment, useState, type ReactNode } from "react";
import styles from "./page.module.css";

type IconName =
  | "activity" | "alert" | "arrow-right" | "bell" | "building" | "calendar" | "camera" | "check"
  | "chevron-down" | "chevron-right" | "clipboard" | "contract" | "file" | "grid" | "image" | "link"
  | "logout" | "message" | "search" | "settings" | "sites" | "team";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "arrow-right": <path d="M4 12h15m-5-5 5 5-5 5" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  building: <path d="M5 20V6.5L12 3l7 3.5V20M8 9h1m3 0h1m3 0h1M8 13h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  calendar: <path d="M5 5h14v15H5V5Zm3-2v4m8-4v4M5 9h14" />,
  camera: <path d="M4 7h3l1.3-2h7.4L17 7h3v11H4V7Zm4 5.5A4 4 0 1 0 16 12.5a4 4 0 0 0-8 0Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  image: <path d="M4 5h16v14H4V5Zm2 11 3-3 2 2 3-4 4 5M8 9h.01" />,
  link: <path d="m10 13.5 4-4m-7 7-1 1a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0m2-2 1-1a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
};

function Icon({ name, size = 18, strokeWidth = 1.8 }: { name: IconName; size?: number; strokeWidth?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const primaryNav = [
  { label: "Dashboard", icon: "grid" as IconName, href: "/dashboard" }, { label: "Sites", icon: "sites" as IconName, href: "/sites" },
  { label: "Evidence", icon: "clipboard" as IconName, count: "12" }, { label: "Issues", icon: "alert" as IconName, count: "5" },
  { label: "Contracts", icon: "contract" as IconName }, { label: "Reports", icon: "file" as IconName },
];
const workspaceNav = [{ label: "Audit history", icon: "activity" as IconName }, { label: "Team & roles", icon: "team" as IconName, href: "/team" }, { label: "Settings", icon: "settings" as IconName }];
const stats = [
  { label: "Active sites", value: "12", copy: "2 added this month", iconSrc: "/assets/dashboard/active-sites.svg", tone: "brand" },
  { label: "Evidence submitted", value: "486", copy: "+14% vs last week", iconSrc: "/assets/dashboard/evidence-submitted.svg", tone: "brand" },
  { label: "Outstanding issues", value: "7", copy: "2 overdue", iconSrc: "/assets/dashboard/outstanding-issues.svg", tone: "danger" },
  { label: "Awaiting verification", value: "18", copy: "Oldest: 26 hrs", iconSrc: "/assets/dashboard/awaiting-verification.svg", tone: "warning" },
  { label: "Missing contract evidence", value: "9", copy: "Across 4 contracts", iconSrc: "/assets/dashboard/missing-contract.svg", tone: "danger" },
];
const pipelineSteps = [
  { label: "CAPTURE", value: "486", copy: "records this week", action: "View evidence" },
  { label: "VERIFY", value: "18", copy: "awaiting supervisor review", action: "Review now" },
  { label: "MAP", value: "9", copy: "requirements missing evidence", action: "Fix gaps" },
  { label: "REPORT", value: "3", copy: "client reports due this week", action: "Build report" },
];
const gapRows = [
  { title: "Daily washroom inspection", meta: "Canary Wharf Tower · Meridian Facilities", count: "5 of 7 evidenced", progress: 71, tone: "warning" },
  { title: "Weekly deep clean — kitchens", meta: "St Anne's School · Lambeth Education", count: "0 of 1 evidenced", progress: 1, tone: "danger" },
  { title: "Daily waste removal log", meta: "Harbour Medical Centre · NHS Property Svcs", count: "6 of 7 evidenced", progress: 86, tone: "warning" },
  { title: "Monthly carpet extraction", meta: "One Riverside · Riverside Estates", count: "18 records submitted by operatives", progress: 100, tone: "success" },
];
const reviewItems = [
  { title: "Washroom clean — L2", meta: "Canary Wharf Tower", byline: "J. Bello · 08:42", imageSrc: "/assets/dashboard/review-washroom.png" },
  { title: "Spill cleared — lobby", meta: "One Riverside", byline: "G. Kowalski · 07:15", imageSrc: "/assets/dashboard/review-lobby.png" },
  { title: "Bins emptied — Block C", meta: "Harbour Medical", byline: "M. Reid · Yesterday", imageSrc: "/assets/dashboard/review-waste-station.png" },
];
const sites = [
  { name: "Canary Wharf Tower", company: "Meridian Facilities", coverage: 84, issues: "3 open", last: "08:42 today", tone: "warning" },
  { name: "Harbour Medical Centre", company: "NHS Property Services", coverage: 96, issues: "1 open", last: "07:58 today", tone: "success" },
  { name: "St Anne's School", company: "Lambeth Education", coverage: 62, issues: "2 open", last: "Yesterday", tone: "danger" },
  { name: "One Riverside", company: "Riverside Estates", coverage: 91, issues: "1 open", last: "07:15 today", tone: "success" },
];
const issues = [
  { title: "Damaged washroom tap", meta: "Canary Wharf · L2 · 2h", status: "Open", tone: "open" }, { title: "Blocked drain, kitchen", meta: "St Anne's School · 1d", status: "Assigned", tone: "assigned" },
  { title: "Graffiti — stairwell B", meta: "One Riverside · 2d", status: "In progress", tone: "progress" }, { title: "Missing soap dispensers", meta: "Harbour Medical · 3d", status: "Awaiting verification", tone: "waiting" },
  { title: "Stained carpet, room 4", meta: "St Anne's School · 4d", status: "Reopened", tone: "open" },
];
const activity = [
  { icon: "check" as IconName, tone: "success", text: "Tunde A. verified washroom inspection · Canary Wharf", time: "10 min ago" }, { icon: "camera" as IconName, tone: "brand", text: "Joseph B. submitted 4 photos · Washroom L2", time: "26 min ago" },
  { icon: "alert" as IconName, tone: "danger", text: "Grace K. reported an issue · Spill in lobby", time: "1 hr ago" }, { icon: "link" as IconName, tone: "accent", text: "Adaeze O. mapped 12 records to “Daily washroom inspection”", time: "2 hrs ago" },
  { icon: "file" as IconName, tone: "neutral", text: "Adaeze O. exported November report · Meridian", time: "Yesterday" },
];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${styles.navItem} ${active ? styles.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${styles.navItem} ${active ? styles.navItemActive : ""}`} type="button">{content}</button>;
}
function CardHeader({ title, copy, link }: { title: string; copy?: string; link?: string }) {
  return <div className={styles.cardHeader}><div><h2>{title}</h2>{copy ? <p>{copy}</p> : null}</div>{link ? <button className={styles.cardLink} type="button">{link}<Icon name="chevron-right" size={14} /></button> : null}</div>;
}

export default function DashboardPage() {
  const [periodOpen, setPeriodOpen] = useState(false);
  const [period, setPeriod] = useState("This week · 1–7 Dec");

  return <main className={styles.page}>
    <aside className={styles.sidebar}>
      <Link className={styles.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
      <button className={styles.workspaceSwitcher} type="button"><span className={styles.workspaceAvatar}>BC</span><span className={styles.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
      <div className={styles.navGroup}><span className={styles.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Dashboard"} />)}</div>
      <div className={styles.navGroup}><span className={styles.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
      <div className={styles.sidebarSpacer} />
      <div className={styles.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button"><Icon name="message" size={16} />Give feedback</button></div>
      <div className={styles.userRow}><span className={styles.userAvatar}>AO</span><span className={styles.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><button className={styles.logout} type="button" aria-label="Log out"><Icon name="logout" size={18} /></button></div>
    </aside>
    <section className={styles.main}>
      <header className={styles.topbar}><p className={styles.breadcrumb}>Dashboard</p><label className={styles.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={styles.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        <div className={styles.pageHeader}><div><h1>Good morning, Adaeze</h1><p>Here&apos;s what needs your attention across 12 sites.</p></div><div className={styles.headerActions}><div className={styles.periodWrap}><button className={styles.periodButton} type="button" onClick={() => setPeriodOpen((current) => !current)}><Icon name="calendar" size={16} />{period}<Icon name="chevron-down" size={16} /></button>{periodOpen ? <div className={styles.periodMenu}>{["This week · 1–7 Dec", "Last week · 24–30 Nov", "This month · December"].map((option) => <button key={option} type="button" onClick={() => { setPeriod(option); setPeriodOpen(false); }}>{option}</button>)}</div> : null}</div><button className={styles.primaryButton} type="button"><Icon name="file" size={18} />Generate report</button></div></div>
        <div className={styles.stats}>{stats.map((stat) => <article className={styles.statCard} key={stat.label}><div className={`${styles.statIcon} ${styles[`tone${stat.tone}`]}`}><img className={styles.statIconImage} src={stat.iconSrc} alt="" /></div><span className={styles.statLabel}>{stat.label}</span><strong>{stat.value}</strong><small>{stat.copy}</small></article>)}</div>
        <section className={styles.pipeline}>{pipelineSteps.map((step, index) => <Fragment key={step.label}>{index > 0 ? <span className={styles.pipelineChevron} aria-hidden="true"><img src="/assets/dashboard/pipeline-chevron-right.svg" alt="" /></span> : null}<div className={styles.pipelineStep}><div className={styles.pipelineTitle}><span>{index + 1}</span><small>{step.label}</small></div><strong>{step.value}</strong><p>{step.copy}</p><button type="button">{step.action}<img className={styles.pipelineArrow} src="/assets/dashboard/pipeline-arrow-right.svg" alt="" /></button></div></Fragment>)}</section>
        <div className={styles.columns}>
          <div className={styles.leftColumn}>
            <section className={styles.card}><CardHeader title="Requirements without enough verified evidence this period" link="View all 9" /><div className={styles.gapList}>{gapRows.map((row) => <div className={styles.gapRow} key={row.title}><span className={`${styles.gapIcon} ${styles[`tone${row.tone}`]}`}><Icon name="alert" size={18} /></span><span className={styles.gapCopy}><strong>{row.title}</strong><small>{row.meta}</small></span><span className={styles.gapProgress}><small>{row.count}</small><span><i className={styles[`progress${row.tone}`]} style={{ width: `${row.progress}%` }} /></span></span><button className={styles.outlineButton} type="button">Resolve</button></div>)}</div></section>
            <section className={styles.card}><CardHeader title="Review queue" copy="18 records submitted by operatives" link="Review queue" /><div className={styles.reviewGrid}>{reviewItems.map((item) => <article className={styles.reviewItem} key={item.title}><div className={styles.photoPlaceholder}><img className={styles.reviewImage} src={item.imageSrc} alt={`${item.title} evidence`} /></div><strong>{item.title}</strong><small>{item.meta}</small><span>{item.byline}</span></article>)}</div></section>
            <section className={`${styles.card} ${styles.tableCard}`}><CardHeader title="Sites at a glance" copy="Coverage = verified evidence ÷ evidence required this period" link="All sites" /><div className={styles.table}><div className={styles.tableHeader}><span>Site</span><span>Evidence coverage</span><span>Open issues</span><span>Last evidence</span></div>{sites.map((site) => <div className={styles.tableRow} key={site.name}><span className={styles.siteCell}><strong>{site.name}</strong><small>{site.company}</small></span><span className={styles.coverageCell}><strong>{site.coverage}%</strong><span className={styles.progressTrack}><i className={styles[`progress${site.tone}`]} style={{ width: `${site.coverage}%` }} /></span></span><span>{site.issues}</span><span>{site.last}</span></div>)}</div></section>
          </div>
          <div className={styles.rightColumn}>
            <section className={styles.card}><CardHeader title="Issues" copy="7 open · 2 overdue" link="All" /><div className={styles.issueList}>{issues.map((issue) => <div className={styles.issueRow} key={issue.title}><span className={styles.issueCopy}><strong>{issue.title}</strong><small>{issue.meta}</small></span><span className={`${styles.statusBadge} ${styles[`status${issue.tone}`]}`}><i />{issue.status}</span></div>)}</div></section>
            <section className={styles.card}><CardHeader title="Recent activity" link="Audit log" /><div className={styles.activityList}>{activity.map((item) => <div className={styles.activityRow} key={item.text}><span className={`${styles.activityIcon} ${styles[`tone${item.tone}`]}`}><Icon name={item.icon} size={14} /></span><span><strong>{item.text}</strong><small>{item.time}</small></span></div>)}</div></section>
          </div>
        </div>
      </div>
    </section>
  </main>;
}
