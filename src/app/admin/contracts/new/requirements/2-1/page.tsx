/* eslint-disable @next/next/no-img-element -- The shell uses local Figma-exported assets. */
"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../../../../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "check" | "checklist" | "chevron-down" | "clipboard" | "contract" | "edit" | "file" | "grid" | "image" | "logout" | "message" | "search" | "settings" | "sites" | "team";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  check: <path d="m5 12 4 4L19 6" />,
  checklist: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  edit: <path d="m4 17 9-9 4 4-9 9H4v-4Zm8-8 2-2a2.8 2.8 0 0 1 4 4l-2 2" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  image: <path d="M4 5h16v14H4V5Zm2 11 3-3 2 2 3-4 4 5M9 9h.01" />,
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
  { label: "Reports", icon: "file" as IconName },
];
const workspaceNav = [
  { label: "Audit history", icon: "activity" as IconName, href: "/admin/audit-history" },
  { label: "Team & roles", icon: "team" as IconName, href: "/admin/team" },
  { label: "Settings", icon: "settings" as IconName },
];

function NavItem({ label, icon, href, count, active }: { label: string; icon: IconName; href?: string; count?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function AppSidebar() {
  return <aside className={shell.sidebar}>
    <Link className={shell.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
    <button className={shell.workspaceSwitcher} type="button"><span className={shell.workspaceAvatar}>BC</span><span className={shell.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
    <div className={shell.navGroup}><span className={shell.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Contracts"} />)}</div>
    <div className={shell.navGroup}><span className={shell.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
    <div className={shell.sidebarSpacer} />
    <div className={shell.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button"><Icon name="message" size={16} />Give feedback</button></div>
    <div className={shell.userRow}><span className={shell.userAvatar}>AO</span><span className={shell.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><Link className={shell.logout} href="/login" aria-label="Log out"><Icon name="logout" size={18} /></Link></div>
  </aside>;
}

type DayStatus = "verified" | "missing" | "closed" | "empty";
const calendarDays: { day: number; status: DayStatus }[] = Array.from({ length: 31 }, (_, index) => ({ day: index + 1, status: index === 0 || index === 1 || index === 3 || index === 4 ? "verified" : index === 2 ? "missing" : index === 5 || index === 6 ? "closed" : "empty" }));

const linkedEvidence = [
  { day: "Fri 5 Dec", id: "EV-20455", detail: "4 photos · checklist 8/8", initials: "JB", person: "Joseph Bello", time: "09:10", verifiedBy: "—", status: "Pending", tone: "pending" },
  { day: "Thu 4 Dec", id: "EV-20431", detail: "4 photos · checklist 8/8", initials: "JB", person: "Joseph Bello", time: "08:55", verifiedBy: "Tunde A.", status: "Verified", tone: "verified" },
  { day: "Wed 3 Dec", id: "", detail: "", initials: "", person: "—", time: "—", verifiedBy: "—", status: "Missing", tone: "missing" },
  { day: "Tue 2 Dec", id: "EV-20388", detail: "4 photos · checklist 8/8", initials: "GK", person: "Grace Kowalski", time: "09:02", verifiedBy: "Tunde A.", status: "Verified", tone: "verified" },
  { day: "Mon 1 Dec", id: "EV-20361", detail: "4 photos · checklist 8/8", initials: "JB", person: "Joseph Bello", time: "08:47", verifiedBy: "Tunde A.", status: "Verified", tone: "verified" },
] as const;

function PhotoThumb() {
  return <span className={styles.photoThumb}><Icon name="image" size={22} /></span>;
}

function PersonAvatar({ initials }: { initials: string }) {
  return initials ? <span className={styles.personAvatar}>{initials}</span> : null;
}

function StatusBadge({ label, tone }: { label: string; tone: "pending" | "verified" | "missing" }) {
  return <span className={`${styles.statusBadge} ${styles[`status${tone[0].toUpperCase()}${tone.slice(1)}`]}`}><i />{label}</span>;
}

function RequirementDetails() {
  const [site, setSite] = useState<"Canary Wharf" | "Kingsway">("Canary Wharf");
  const [selectedDay, setSelectedDay] = useState(3);

  return <div className={styles.detailsView}>
    <header className={styles.detailsHeader}>
      <div className={styles.detailsIdentity}><span className={styles.requirementIcon}><Icon name="checklist" size={26} /></span><div><div className={styles.detailsTitleRow}><h1>Daily washroom inspection</h1><span className={styles.partialBadge}><i />Partial</span></div><p>Ref 2.1 · Office cleaning 2025–27 · Daily, Mon–Fri · Photo + checklist + supervisor sign-off</p></div></div>
      <Link className={styles.editRequirement} href="/admin/contracts/new/requirements"><Icon name="edit" size={18} />Edit requirement</Link>
    </header>

    <section className={styles.coverageCard} aria-label="December coverage">
      <div className={styles.coverageHeader}><div><h2>December coverage</h2><p>Required on 23 working days · 7 days elapsed</p></div><span>4 verified · 1 pending · 1 missing</span></div>
      <div className={styles.calendar} aria-label="December coverage calendar">{calendarDays.map(({ day, status }) => <button className={`${styles.calendarDay} ${styles[`calendar${status[0].toUpperCase()}${status.slice(1)}`]} ${selectedDay === day ? styles.calendarSelected : ""}`} type="button" key={day} aria-label={`December ${day}, ${status}`} onClick={() => setSelectedDay(day)}><span /><small>{day}</small></button>)}</div>
    </section>

    <div className={styles.detailColumns}>
      <section className={styles.linkedCard} aria-label="Linked evidence">
        <div className={styles.cardHeader}><div><h2>Linked evidence</h2><p>This week · Canary Wharf Tower</p></div><div className={styles.siteTabs}><button className={site === "Canary Wharf" ? styles.siteTabActive : ""} type="button" onClick={() => setSite("Canary Wharf")}>Canary Wharf</button><button className={site === "Kingsway" ? styles.siteTabActive : ""} type="button" onClick={() => setSite("Kingsway")}>Kingsway</button></div></div>
        <div className={styles.evidenceTable} role="table" aria-label="Linked evidence for this requirement">
          <div className={styles.evidenceTableHeader} role="row"><span>Day</span><span>Evidence</span><span>Recorded by</span><span>Time</span><span>Verified by</span><span>Status</span></div>
          {linkedEvidence.map((item) => <div className={styles.evidenceRow} role="row" key={item.day}>
            <span className={styles.dayCell}>{item.day}</span>
            {item.id ? <span className={styles.evidenceCell}><span className={styles.evidenceInner}><PhotoThumb /><span><strong>{item.id}</strong><small>{item.detail}</small></span></span></span> : <span className={styles.emptyEvidence}><strong>Nothing recorded</strong><button type="button" onClick={() => setSelectedDay(3)}>Link evidence</button></span>}
            <span className={styles.recordedCell}><PersonAvatar initials={item.initials} /><span>{item.person}</span></span>
            <span>{item.time}</span><span>{item.verifiedBy}</span><span>{item.tone === "missing" ? <StatusBadge label={item.status} tone="missing" /> : <StatusBadge label={item.status} tone={item.tone} />}</span>
          </div>)}
        </div>
      </section>

      <section className={styles.specCard} aria-label="Requirement spec">
        <h2>Requirement spec</h2>
        <div className={styles.specRow}><span>Contract wording</span><strong>“Washrooms to be inspected and cleaned daily with records retained.” (Sched. 2.1)</strong></div>
        <div className={styles.specRow}><span>Evidence needed</span><div className={styles.specChips}><span>• Photo</span><span>• Checklist</span><span>• Sign-off</span></div></div>
        <div className={styles.specRow}><span>Target</span><strong>100% of required days</strong></div>
        <div className={styles.specRow}><span>Auto-mapping</span><strong>Activity = Washroom inspection</strong></div>
        <div className={styles.specRow}><span>In report</span><strong>Monthly · Section 2</strong></div>
      </section>
    </div>
  </div>;
}

export default function RequirementDetailsPage() {
  const loading = useDemoLoading();
  return <main className={shell.page}>
    <AppSidebar />
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Contracts / Office cleaning 2025–27 / 2.1</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>{loading ? <DemoSkeleton variant="requirementDetail" /> : <RequirementDetails />}</div>
    </section>
  </main>;
}
