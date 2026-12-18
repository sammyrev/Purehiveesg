/* eslint-disable @next/next/no-img-element -- Dashboard review images are local demo assets. */

"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { MobileFooter } from "@/components/MobileFooter";
import styles from "./page.module.css";

type IconName = "alert" | "check" | "chevron-right" | "clock";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  clock: <path d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
};

function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const stats: Array<{ label: string; mobileLabel?: string; value: string; copy: string; mobileCopy?: string; icon: string; tone: string; mobileHidden: boolean }> = [
  { label: "My sites", value: "4", copy: "Canary Wharf, Kingsway +2", icon: "/assets/dashboard/sites-building.svg", tone: "brand", mobileHidden: true },
  { label: "Awaiting verification", value: "18", copy: "Oldest 26 hrs", icon: "/assets/dashboard/awaiting-verification.svg", tone: "brand", mobileHidden: true },
  { label: "Open issues", value: "5", copy: "2 overdue", icon: "/assets/dashboard/outstanding-issues.svg", tone: "danger", mobileHidden: false },
  { label: "Missing evidence", mobileLabel: "Missing", value: "3", copy: "This week", mobileCopy: "this week", icon: "/assets/dashboard/missing-contract.svg", tone: "warning", mobileHidden: false },
];

const verifyItems = [
  { title: "Washroom inspection — L2", meta: "Canary Wharf Tower · Joseph Bello · 08:42 · 4 photos", checklist: "Checklist 8/8", image: "/assets/dashboard/review-washroom.png", href: "/supervisor/evidence/ev-20481" },
  { title: "Spill cleaned — lobby", meta: "One Riverside · Grace Kowalski · 07:15 · 2 photos", checklist: "Checklist 5/5", image: "/assets/dashboard/review-lobby.png", href: "/supervisor/evidence/ev-20483" },
  { title: "Kitchen deep clean — L6", meta: "Canary Wharf Tower · Grace Kowalski · Yesterday · 6 photos", checklist: "Not mapped", image: "/assets/dashboard/review-lobby.png", href: "/supervisor/evidence/ev-20484" },
];

const issueItems = [
  { title: "Spill in main lobby", meta: "One Riverside · Unassigned", mobileMeta: "One Riverside · Unassigned", status: "Open", tone: "open", action: "Assign" },
  { title: "Damaged washroom tap", meta: "Canary Wharf · Due 14:00", mobileMeta: "Fix submitted · review", status: "Awaiting verification", tone: "waiting", action: "Review" },
  { title: "Graffiti — stairwell B", meta: "One Riverside · Due 10 Dec", mobileMeta: "One Riverside · Due 10 Dec", status: "In progress", tone: "progress", action: "Review" },
  { title: "Lift floor scuffed", meta: "Kingsway · Unassigned", mobileMeta: "Kingsway · Unassigned", status: "Open", tone: "open", action: "Assign" },
];

const sites = [
  { name: "Canary Wharf Tower", meta: "2 open issues", coverage: 84, tone: "warning" },
  { name: "Kingsway Offices", meta: "1 open issue", coverage: 95, tone: "success" },
  { name: "One Riverside", meta: "1 open issue", coverage: 91, tone: "success" },
  { name: "Elm Court Housing", meta: "0 open issues", coverage: 88, tone: "warning" },
];

const team = [
  { initials: "JB", name: "Joseph Bello", role: "Canary Wharf · 6 records" },
  { initials: "GK", name: "Grace Kowalski", role: "One Riverside · 4 records" },
  { initials: "MR", name: "Marcus Reid", role: "Kingsway · 2 records" },
];

export default function SupervisorDashboardPage() {
  return (
    <main className={styles.page}>
      <AdminSidebar role="supervisor" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb="Dashboard" className={styles.supervisorTopbar} />
        <header className={styles.mobileHeader}>
          <div><span>4 sites · Mon 8 Dec</span><h1>Morning, Tunde</h1></div>
          <span className={styles.mobileAvatar}>TA</span>
        </header>
        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <div><h1>Morning, Tunde</h1><p>You supervise 4 sites. Here&apos;s what needs you today.</p></div>
          </header>

          <div className={styles.mobileVerifyCta}>
            <span>TO VERIFY</span><strong>18 records</strong><small>Oldest 26h</small>
            <Link href="/supervisor/evidence"><Icon name="check" size={14} />Start verifying</Link>
          </div>

          <div className={styles.stats}>
            {stats.map((stat) => <article className={`${styles.statCard} ${stat.mobileHidden ? styles.mobileHidden : ""}`} key={stat.label}>
              <span className={`${styles.statIcon} ${styles[`tone${stat.tone}`]}`}><img src={stat.icon} alt="" /></span>
              <span className={styles.statLabel}><span className={stat.mobileLabel ? styles.desktopOnly : ""}>{stat.label}</span>{stat.mobileLabel ? <span className={styles.mobileOnly}>{stat.mobileLabel}</span> : null}</span><strong>{stat.value}</strong><small><span className={stat.mobileCopy ? styles.desktopOnly : ""}>{stat.copy}</span>{stat.mobileCopy ? <span className={styles.mobileOnly}>{stat.mobileCopy}</span> : null}</small>
            </article>)}
          </div>

          <div className={styles.dashboardGrid}>
            <div className={styles.leftColumn}>
              <section className={`${styles.card} ${styles.verifyCard}`}>
                <div className={styles.cardHeader}><div><h2>Verify next</h2><p>Oldest first · 18 waiting</p></div><Link href="/supervisor/evidence">Open queue <Icon name="chevron-right" size={14} /></Link></div>
                <div className={styles.verifyList}>{verifyItems.map((item) => <Link className={styles.verifyRow} href={item.href} key={item.title}>
                  <img className={styles.reviewThumb} src={item.image} alt="" />
                  <span className={styles.rowCopy}><strong>{item.title}</strong><small>{item.meta}</small></span>
                  <span className={styles.checklist}>{item.checklist}</span>
                  <span className={styles.verifyActions}><button type="button">Reject</button><button className={styles.approve} type="button"><Icon name="check" size={14} />Approve</button></span>
                </Link>)}</div>
              </section>

              <section className={`${styles.card} ${styles.sitesCard}`}>
                <div className={styles.cardHeader}><div><h2>My sites</h2><p>Evidence coverage this week</p></div><Link href="/supervisor/sites"><span className={styles.desktopOnly}>All sites</span><span className={styles.mobileOnly}>All</span> <Icon name="chevron-right" size={14} /></Link></div>
                <div className={styles.siteList}>{sites.map((site) => <Link className={styles.siteRow} href={`/supervisor/sites/${site.name.toLowerCase().replaceAll(" ", "-")}`} key={site.name}>
                  <span className={styles.siteIcon}><img src="/assets/dashboard/sites-building.svg" alt="" /></span><span className={styles.siteCopy}><strong>{site.name}</strong><small>{site.meta}</small><small className={styles.mobileSiteCoverage}>{site.coverage}% evidence coverage</small></span><span className={styles.siteProgress}><b>{site.coverage}%</b><i className={styles[`progress${site.tone}`]} style={{ width: `${site.coverage}%` }} /></span><Icon name="chevron-right" size={14} />
                </Link>)}</div>
              </section>
            </div>

            <div className={styles.rightColumn}>
              <section className={`${styles.card} ${styles.issuesCard}`}>
                <div className={styles.cardHeader}><div><h2>Issues needing you</h2><p>5 open · 2 overdue</p></div><Link href="/supervisor/issues"><span className={styles.desktopOnly}>All issues</span><span className={styles.mobileOnly}>All</span> <Icon name="chevron-right" size={14} /></Link></div>
                <div className={styles.issueList}>{issueItems.map((issue) => <Link className={styles.issueRow} href="/supervisor/issues/IS-0317" key={issue.title}><span className={`${styles.issueIcon} ${styles[`issueIcon${issue.tone}`]}`}><Icon name={issue.tone === "waiting" ? "clock" : "alert"} size={20} /></span><span className={styles.issueCopy}><strong>{issue.title}</strong><small><span className={styles.desktopOnly}>{issue.meta}</span><span className={styles.mobileOnly}>{issue.mobileMeta}</span></small></span><span className={`${styles.statusBadge} ${styles[`status${issue.tone}`]}`}><i />{issue.status}</span><span className={styles.issueAction}>{issue.action}</span></Link>)}</div>
              </section>

              <section className={`${styles.card} ${styles.teamCard}`}>
                <div className={styles.cardHeader}><div><h2>Team on shift today</h2></div><span className={styles.cardMeta}>3 people</span></div>
                <div className={styles.teamList}>{team.map((member) => <div className={styles.teamRow} key={member.name}><i>{member.initials}</i><span><strong>{member.name}</strong><small>{member.role}</small></span></div>)}</div>
              </section>
            </div>
          </div>
        </div>
      </section>
      <MobileFooter role="supervisor" />
    </main>
  );
}
