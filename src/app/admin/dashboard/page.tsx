/* eslint-disable @next/next/no-img-element -- The brand mark is a local SVG export shared with the auth flow. */
"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import styles from "./page.module.css";

type IconName =
  | "activity" | "alert" | "arrow-right" | "bell" | "building" | "calendar" | "camera" | "check"
  | "chevron-down" | "chevron-left" | "chevron-right" | "clipboard" | "contract" | "file" | "grid" | "image" | "link"
  | "logout" | "message" | "more" | "search" | "send" | "settings" | "sites" | "team" | "x";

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
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  image: <path d="M4 5h16v14H4V5Zm2 11 3-3 2 2 3-4 4 5M8 9h.01" />,
  link: <path d="m10 13.5 4-4m-7 7-1 1a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0m2-2 1-1a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="2.4" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  send: <path d="m3 4 18 8-18 8 4-8-4-8Zm4 8h14" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
};

function Icon({ name, size = 18, strokeWidth = 1.8 }: { name: IconName; size?: number; strokeWidth?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const primaryNav = [
  { label: "Dashboard", icon: "grid" as IconName, href: "/admin/dashboard" }, { label: "Sites", icon: "sites" as IconName, href: "/admin/sites" },
  { label: "Evidence", icon: "clipboard" as IconName, count: "12" }, { label: "Issues", icon: "alert" as IconName, count: "5", href: "/admin/issues" },
  { label: "Contracts", icon: "contract" as IconName, href: "/admin/contracts" }, { label: "Reports", icon: "file" as IconName },
];
const workspaceNav = [{ label: "Audit history", icon: "activity" as IconName, href: "/admin/audit-history" }, { label: "Team & roles", icon: "team" as IconName, href: "/admin/team" }, { label: "Settings", icon: "settings" as IconName }];
const stats = [
  { label: "Active sites", mobileLabel: "Active sites", value: "12", copy: "2 added this month", mobileCopy: "2 new", iconSrc: "/assets/dashboard/active-sites.svg", tone: "brand" },
  { label: "Evidence submitted", mobileLabel: "Evidence", value: "486", copy: "+14% vs last week", mobileCopy: "+14%", iconSrc: "/assets/dashboard/evidence-submitted.svg", tone: "brand" },
  { label: "Outstanding issues", mobileLabel: "Issues", value: "7", copy: "2 overdue", mobileCopy: "2 overdue", iconSrc: "/assets/dashboard/outstanding-issues.svg", tone: "danger" },
  { label: "Awaiting verification", mobileLabel: "To verify", value: "18", copy: "Oldest: 26 hrs", mobileCopy: "Oldest 26h", iconSrc: "/assets/dashboard/awaiting-verification.svg", tone: "warning" },
  { label: "Missing contract evidence", mobileLabel: "Missing", value: "9", copy: "Across 4 contracts", mobileCopy: "4 contracts", iconSrc: "/assets/dashboard/missing-contract.svg", tone: "danger" },
];
const pipelineSteps = [
  { label: "CAPTURE", mobileLabel: "Capture", value: "486", copy: "records this week", mobileCopy: "records", action: "View evidence" },
  { label: "VERIFY", mobileLabel: "Verify", value: "18", copy: "awaiting supervisor review", mobileCopy: "awaiting review", action: "Review now" },
  { label: "MAP", mobileLabel: "Map", value: "9", copy: "requirements missing evidence", mobileCopy: "missing evidence", action: "Fix gaps" },
  { label: "REPORT", mobileLabel: "Report", value: "3", copy: "client reports due this week", mobileCopy: "due this week", action: "Build report" },
];
const gapRows = [
  { title: "Daily washroom inspection", meta: "Canary Wharf Tower · Meridian Facilities", count: "5 of 7 evidenced", progress: 71, tone: "warning" },
  { title: "Weekly deep clean — kitchens", meta: "St Anne's School · Lambeth Education", count: "0 of 1 evidenced", progress: 1, tone: "danger" },
  { title: "Daily waste removal log", meta: "Harbour Medical Centre · NHS Property Svcs", count: "6 of 7 evidenced", progress: 86, tone: "warning" },
  { title: "Monthly carpet extraction", meta: "One Riverside · Riverside Estates", count: "0 of 1 evidenced", progress: 1, tone: "danger" },
];
const reviewItems = [
  { title: "Washroom clean — L2", meta: "Canary Wharf Tower", byline: "J. Bello · 08:42", imageSrc: "/assets/dashboard/review-washroom.png" },
  { title: "Spill cleared — lobby", meta: "One Riverside", byline: "G. Kowalski · 07:15", imageSrc: "/assets/dashboard/review-lobby.png" },
  { title: "Bins emptied — Block C", meta: "Harbour Medical", byline: "M. Reid · Yesterday", imageSrc: "/assets/dashboard/review-waste-station.png" },
];
const sites = [
  { name: "Canary Wharf Tower", company: "Meridian Facilities", coverage: 84, issues: "3 open", last: "08:42 today", tone: "warning", href: "/admin/sites/canary-wharf-tower" },
  { name: "Harbour Medical Centre", company: "NHS Property Services", coverage: 96, issues: "1 open", last: "07:58 today", tone: "success", href: "/admin/sites/harbour-medical-centre" },
  { name: "St Anne's School", company: "Lambeth Education", coverage: 62, issues: "2 open", last: "Yesterday", tone: "danger", href: "/admin/sites/st-annes-school" },
  { name: "One Riverside", company: "Riverside Estates", coverage: 91, issues: "1 open", last: "07:15 today", tone: "success", href: "/admin/sites/one-riverside" },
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
function CardHeader({ title, mobileTitle, copy, link, mobileLink, href }: { title: string; mobileTitle?: string; copy?: string; link?: string; mobileLink?: string; href?: string }) {
  const titleContent = mobileTitle ? <><span className={styles.desktopCardTitle}>{title}</span><span className={styles.mobileCardTitle}>{mobileTitle}</span></> : title;
  const linkContent = <>{mobileLink ? <><span className={styles.desktopCardLink}>{link}</span><span className={styles.mobileCardLink}>{mobileLink}</span></> : link}<Icon name="chevron-right" size={14} /></>;
  return (
    <div className={styles.cardHeader}>
      <div>
        <h2>{titleContent}</h2>
        {copy ? <p>{copy}</p> : null}
      </div>
      {link ? (
        href ? (
          <Link className={styles.cardLink} href={href}>{linkContent}</Link>
        ) : (
          <button className={styles.cardLink} type="button">{linkContent}</button>
        )
      ) : null}
    </div>
  );
}

export default function DashboardPage() {
  const [periodOpen, setPeriodOpen] = useState(false);
  const [period, setPeriod] = useState("This week · 1–7 Dec");
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(4);
  const [feedbackType, setFeedbackType] = useState("Confusing");
  const [feedbackLocation, setFeedbackLocation] = useState("Dashboard (detected automatically)");
  const [feedbackLocationOpen, setFeedbackLocationOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("The “Missing contract evidence” list is great, but I wasn't sure if Resolve would notify the operative.");
  const [feedbackMobileMessage, setFeedbackMobileMessage] = useState("Not sure if Resolve notifies the operative.");
  const [attachScreenshot, setAttachScreenshot] = useState(true);
  const [contactMe, setContactMe] = useState(true);
  const periodRef = useRef<HTMLDivElement | null>(null);
  const loading = useDemoLoading();

  useEffect(() => {
    if (!periodOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && periodRef.current?.contains(event.target)) return;
      setPeriodOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [periodOpen]);

  return <main className={styles.page}>
    <aside className={styles.sidebar}>
      <Link className={styles.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
      <button className={styles.workspaceSwitcher} type="button"><span className={styles.workspaceAvatar}>BC</span><span className={styles.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
      <div className={styles.navGroup}><span className={styles.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Dashboard"} />)}</div>
      <div className={styles.navGroup}><span className={styles.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
      <div className={styles.sidebarSpacer} />
      <div className={styles.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button" onClick={() => setFeedbackOpen(true)}><Icon name="message" size={16} />Give feedback</button></div>
      <div className={styles.userRow}><span className={styles.userAvatar}>AO</span><span className={styles.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><Link className={styles.logout} href="/login" aria-label="Log out"><Icon name="logout" size={18} /></Link></div>
    </aside>
    <section className={styles.main}>
      <header className={styles.topbar}><p className={styles.breadcrumb}>Dashboard</p><label className={styles.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={styles.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <header className={styles.mobileDashboardHeader}>
        <div>
          <span>{period}</span>
          <h1>Morning, Adaeze</h1>
        </div>
        <button className={styles.mobileNotification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button>
      </header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="dashboard" /> : <>
        <div className={styles.pageHeader}><div><h1>Good morning, Adaeze</h1><p>Here&apos;s what needs your attention across 12 sites.</p></div><div className={styles.headerActions}><div className={styles.periodWrap} ref={periodRef}><button className={styles.periodButton} type="button" aria-haspopup="listbox" aria-expanded={periodOpen} onClick={() => setPeriodOpen((current) => !current)}><Icon name="calendar" size={16} />{period}<Icon name="chevron-down" size={16} /></button>{periodOpen ? <div className={styles.periodMenu} role="listbox">{["This week · 1–7 Dec", "Last week · 24–30 Nov", "This month · December"].map((option) => <button key={option} type="button" role="option" aria-selected={period === option} onClick={() => { setPeriod(option); setPeriodOpen(false); }}>{option}</button>)}</div> : null}</div><button className={styles.primaryButton} type="button"><Icon name="file" size={18} />Generate report</button></div></div>
        <div className={styles.stats}>{stats.map((stat) => <article className={styles.statCard} key={stat.label}><div className={`${styles.statIcon} ${styles[`tone${stat.tone}`]}`}><img className={styles.statIconImage} src={stat.iconSrc} alt="" /></div><span className={styles.statLabel}><span className={styles.desktopStatLabel}>{stat.label}</span><span className={styles.mobileStatLabel}>{stat.mobileLabel}</span></span><strong>{stat.value}</strong><small><span className={styles.desktopStatCopy}>{stat.copy}</span><span className={styles.mobileStatCopy}>{stat.mobileCopy}</span></small></article>)}</div>
        <section className={styles.pipeline}>{pipelineSteps.map((step, index) => <Fragment key={step.label}>{index > 0 ? <span className={styles.pipelineChevron} aria-hidden="true"><img src="/assets/dashboard/pipeline-chevron-right.svg" alt="" /></span> : null}<div className={styles.pipelineStep}><div className={styles.pipelineTitle}><span>{index + 1}</span><small><span className={styles.desktopPipelineLabel}>{step.label}</span><span className={styles.mobilePipelineLabel}>{step.mobileLabel}</span></small></div><div className={styles.pipelineMetric}><strong>{step.value}</strong><p><span className={styles.desktopPipelineCopy}>{step.copy}</span><span className={styles.mobilePipelineCopy}>{step.mobileCopy}</span></p></div><button type="button">{step.action}<img className={styles.pipelineArrow} src="/assets/dashboard/pipeline-arrow-right.svg" alt="" /></button></div></Fragment>)}</section>
        <div className={styles.columns}>
          <div className={styles.leftColumn}>
            <section className={styles.card}><CardHeader title="Missing contract evidence" mobileTitle="Missing contract evidence" copy="Requirements without enough verified evidence this period" link="View all 9" mobileLink="View all" /><div className={styles.gapList}>{gapRows.map((row) => <div className={styles.gapRow} key={row.title}><span className={`${styles.gapIcon} ${styles[`tone${row.tone}`]}`}><Icon name="alert" size={18} /></span><span className={styles.gapCopy}><strong>{row.title}</strong><small>{row.meta}</small></span><span className={styles.gapProgress}><small>{row.count}</small><span><i className={styles[`progress${row.tone}`]} style={{ width: `${row.progress}%` }} /></span></span><button className={styles.outlineButton} type="button"><span className={styles.desktopAction}>Resolve</span><span className={styles.mobileAction}>Fix</span></button></div>)}</div></section>
            <section className={styles.card}><CardHeader title="Awaiting verification" copy="18 records submitted by operatives" link="Review queue" /><div className={styles.reviewGrid}>{reviewItems.map((item) => <article className={styles.reviewItem} key={item.title}><div className={styles.photoPlaceholder}><img className={styles.reviewImage} src={item.imageSrc} alt={`${item.title} evidence`} /></div><strong>{item.title}</strong><small>{item.meta}</small><span>{item.byline}</span></article>)}</div></section>
            <section className={`${styles.card} ${styles.tableCard}`}>
              <CardHeader
                title="Sites at a glance"
                copy="Coverage = verified evidence ÷ evidence required this period"
                link="All sites"
                href="/admin/sites"
              />
              <div className={styles.table}>
                <div className={styles.tableHeader}>
                  <span>Site</span>
                  <span>Evidence coverage</span>
                  <span>Open issues</span>
                  <span>Last evidence</span>
                </div>
                {sites.map((site) => (
                  <Link className={styles.tableRow} href={site.href} key={site.name}>
                    <span className={styles.siteCell}>
                      <strong>{site.name}</strong>
                      <small>{site.company}</small>
                    </span>
                    <span className={styles.coverageCell}>
                      <strong>{site.coverage}%</strong>
                      <span className={styles.progressTrack}>
                        <i className={styles[`progress${site.tone}`]} style={{ width: `${site.coverage}%` }} />
                      </span>
                    </span>
                    <span>{site.issues}</span>
                    <span>{site.last}</span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
          <div className={styles.rightColumn}>
            <section className={`${styles.card} ${styles.issuesCard}`}>
              <CardHeader title="Outstanding issues" copy="7 open · 2 overdue" link="All" />
              <div className={styles.issueList}>
                {issues.map((issue) => (
                  <div className={styles.issueRow} key={issue.title}>
                    <span className={styles.issueCopy}>
                      <strong>{issue.title}</strong>
                      <small>{issue.meta}</small>
                    </span>
                    <span className={`${styles.statusBadge} ${styles[`status${issue.tone}`]}`}>
                      <i />
                      {issue.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>
            <section className={styles.card}><CardHeader title="Recent activity" link="Audit log" /><div className={styles.activityList}>{activity.map((item) => <div className={styles.activityRow} key={item.text}><span className={`${styles.activityIcon} ${styles[`tone${item.tone}`]}`}><Icon name={item.icon} size={14} /></span><span><strong>{item.text}</strong><small>{item.time}</small></span></div>)}</div></section>
          </div>
        </div>
        </>}
      </div>
    </section>
    <MobileFooter active="home" />
    {feedbackOpen ? <div className={styles.modalScrim} role="presentation" onMouseDown={() => setFeedbackOpen(false)}>
      <section className={styles.feedbackModal} role="dialog" aria-modal="true" aria-labelledby="feedback-title" onMouseDown={(event) => event.stopPropagation()}>
        <header className={styles.feedbackModalHeader}>
          <div><h2 id="feedback-title"><span className={styles.desktopFeedbackTitle}>Share pilot feedback</span><span className={styles.mobileFeedbackTitle}>Pilot feedback</span></h2><p>Goes straight to the PureHive team. Takes about a minute.</p></div>
          <button className={styles.feedbackClose} type="button" aria-label="Close feedback dialog" onClick={() => setFeedbackOpen(false)}><span className={styles.desktopFeedbackClose}><Icon name="x" size={18} /></span><span className={styles.mobileFeedbackClose}><Icon name="chevron-left" size={20} /></span></button>
        </header>
        <div className={styles.feedbackBody}>
          <fieldset className={styles.feedbackGroup}><legend>How easy was what you were just doing?</legend><div className={styles.ratingGrid}>{[{ value: 1, label: "Very hard" }, { value: 2, label: "Hard" }, { value: 3, label: "OK" }, { value: 4, label: "Easy" }, { value: 5, label: "Very easy" }].map((rating) => <button key={rating.value} className={`${styles.ratingOption} ${feedbackRating === rating.value ? styles.ratingSelected : ""}`} type="button" onClick={() => setFeedbackRating(rating.value)}><strong>{rating.value}</strong><span>{rating.label}</span></button>)}</div><div className={styles.feedbackRatingScale}><span>Very hard</span><span>Very easy</span></div></fieldset>
          <fieldset className={styles.feedbackGroup}><legend>What kind of feedback?</legend><div className={styles.feedbackChips}>{["Broken", "Confusing", "Missing feature", "Idea"].map((type) => <button key={type} className={`${styles.feedbackChip} ${feedbackType === type ? styles.feedbackChipSelected : ""}`} type="button" onClick={() => setFeedbackType(type)}>{type}</button>)}</div></fieldset>
          <div className={styles.feedbackField}><label htmlFor="feedback-location">Where were you?</label><div className={styles.feedbackSelectWrap}><button id="feedback-location" className={styles.feedbackSelect} type="button" aria-haspopup="listbox" aria-expanded={feedbackLocationOpen} onClick={() => setFeedbackLocationOpen((current) => !current)}><span className={styles.feedbackLocationDesktop}>{feedbackLocation}</span><span className={styles.feedbackLocationMobile}>{feedbackLocation === "Dashboard (detected automatically)" ? "Dashboard (detected)" : feedbackLocation}</span><Icon name="chevron-down" size={18} /></button>{feedbackLocationOpen ? <div className={styles.feedbackSelectMenu} role="listbox">{["Dashboard (detected automatically)", "Sites", "Evidence", "Issues", "Reports"].map((location) => <button key={location} type="button" role="option" aria-selected={feedbackLocation === location} onClick={() => { setFeedbackLocation(location); setFeedbackLocationOpen(false); }}>{location}</button>)}</div> : null}</div></div>
          <div className={styles.feedbackField}><label htmlFor="feedback-message-desktop">Tell us more</label><textarea className={styles.feedbackMessageDesktop} id="feedback-message-desktop" value={feedbackMessage} onChange={(event) => setFeedbackMessage(event.target.value)} /><textarea className={styles.feedbackMessageMobile} id="feedback-message-mobile" value={feedbackMobileMessage} onChange={(event) => setFeedbackMobileMessage(event.target.value)} /></div>
          <label className={styles.feedbackToggleRow}><button className={`${styles.feedbackCheckbox} ${attachScreenshot ? styles.feedbackCheckboxChecked : ""}`} type="button" role="checkbox" aria-checked={attachScreenshot} onClick={() => setAttachScreenshot((current) => !current)}>{attachScreenshot ? <Icon name="check" size={14} /> : null}</button><span>Attach a screenshot</span></label>
          <label className={`${styles.feedbackToggleRow} ${styles.feedbackContactRow}`}><button className={`${styles.feedbackToggle} ${contactMe ? styles.feedbackToggleOn : ""}`} type="button" role="switch" aria-checked={contactMe} onClick={() => setContactMe((current) => !current)}><span /></button><span>OK to contact me about this</span></label>
        </div>
        <footer className={styles.feedbackFooter}><span /><button className={styles.feedbackCancel} type="button" onClick={() => setFeedbackOpen(false)}>Cancel</button><button className={styles.feedbackSubmit} type="button" onClick={() => setFeedbackOpen(false)}><Icon name="message" size={18} />Send feedback</button></footer>
      </section>
    </div> : null}
  </main>;
}
