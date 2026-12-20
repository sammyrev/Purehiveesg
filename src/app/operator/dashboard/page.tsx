"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { MobileFooter } from "@/components/MobileFooter";
import styles from "./page.module.css";

type IconName = "alert" | "camera" | "check" | "check-circle" | "chevron-right" | "pin";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  camera: <path d="M4 8h3l2-3h6l2 3h3v11H4V8Zm8 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "check-circle": <path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM9 12l2 2 4-4" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  pin: <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

type Check = {
  title: string;
  mobileTitle: string;
  detail: string;
  mobileDetail: string;
  done: boolean;
  due?: string;
};

const checks: Check[] = [
  { title: "Washroom inspection · Level 2", mobileTitle: "Washroom inspection · L2", detail: "Daily · photo + checklist", mobileDetail: "Contract: daily · photo + checklist", done: false, due: "Due 10:00" },
  { title: "Floor cleaning · Levels 1–4", mobileTitle: "Floor cleaning · L1–4", detail: "Submitted 07:30", mobileDetail: "Submitted 07:30", done: true },
  { title: "Waste removal", mobileTitle: "Waste removal", detail: "Submitted 07:05", mobileDetail: "Submitted 07:05", done: true },
];

const week = [
  { value: "24", label: "records", tone: "" },
  { value: "20", label: "verified", tone: "" },
  { value: "1", label: "to redo", tone: "redo" },
];

function SyncStatus({ className = "" }: { className?: string }) {
  return <span className={`${styles.sync} ${className}`}><Icon name="check-circle" size={14} />All records synced · 08:44</span>;
}

export default function OperatorDashboardPage() {
  const done = checks.filter((check) => check.done).length;

  return (
    <main className={styles.page}>
      <AdminSidebar role="operator" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb="Home" className={styles.topbar} />
        <header className={styles.mobileHeader}>
          <div><span>Mon 8 Dec</span><h1>Morning, Joseph</h1></div>
          <span className={styles.mobileAvatar}>JB</span>
        </header>
        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <div><h1>Morning, Joseph</h1><p>Monday 8 December · {done} of {checks.length} checks done</p></div>
            <SyncStatus className={styles.desktopOnly} />
          </header>

          <section className={styles.siteHero} aria-label="Current site">
            <span className={styles.heroPin}><Icon name="pin" size={20} /></span>
            <div className={styles.heroCopy}>
              <span>You&apos;re at</span>
              <strong>Canary Wharf Tower</strong>
              <small className={styles.desktopOnly}>25 Canada Square · <button type="button">Change site</button></small>
            </div>
            <button className={`${styles.changeLink} ${styles.mobileOnly}`} type="button">Change</button>
            <div className={styles.heroActions}>
              <Link className={styles.reportButton} href="/operator/record?report=1"><Icon name="alert" size={18} />Report an issue</Link>
              <Link className={styles.recordButton} href="/operator/record"><Icon name="camera" size={18} />Record work</Link>
            </div>
          </section>

          <div className={styles.grid}>
            <section className={`${styles.card} ${styles.checksCard}`}>
              <div className={styles.cardHeader}>
                <div><h2>Today&apos;s checks</h2><p className={styles.desktopOnly}>From your site&apos;s contract requirements</p></div>
                <span className={`${styles.cardMeta} ${styles.mobileOnly}`}>{done} of {checks.length} done</span>
              </div>
              <ul className={styles.checkList}>
                {checks.map((check) => <li className={`${styles.checkRow} ${check.done ? styles.checkDone : ""}`} key={check.title}>
                  <span className={styles.checkMark}>{check.done ? <Icon name="check" size={14} /> : null}</span>
                  <span className={styles.checkCopy}>
                    <strong><span className={styles.desktopOnly}>{check.title}</span><span className={styles.mobileOnly}>{check.mobileTitle}</span></strong>
                    <small><span className={styles.desktopOnly}>{check.detail}</span><span className={styles.mobileOnly}>{check.mobileDetail}</span></small>
                  </span>
                  {check.done ? <span className={styles.doneLabel}>Done</span> : <>
                    <span className={styles.duePill}><i />{check.due}</span>
                    <Link className={`${styles.startButton} ${styles.desktopOnly}`} href="/operator/record">Start</Link>
                  </>}
                </li>)}
              </ul>
            </section>

            <aside className={styles.sideColumn}>
              <section className={styles.fixCard} aria-label="Fix assigned to you">
                <span className={styles.fixIcon}><Icon name="alert" size={18} /></span>
                <span className={styles.fixCopy}><strong>Fix assigned to you</strong><small>Damaged washroom tap · L2 · by 14:00</small></span>
                <Link className={`${styles.fixChevron} ${styles.mobileOnly}`} href="/operator/issues/IS-0317" aria-label="Open issue"><Icon name="chevron-right" size={16} /></Link>
                <Link className={`${styles.openIssue} ${styles.desktopOnly}`} href="/operator/issues/IS-0317">Open issue</Link>
              </section>

              <section className={`${styles.card} ${styles.weekCard} ${styles.desktopOnly}`}>
                <h2>This week</h2>
                <div className={styles.weekStats}>{week.map((stat) => <div key={stat.label}><strong className={stat.tone ? styles.redo : ""}>{stat.value}</strong><small>{stat.label}</small></div>)}</div>
              </section>
            </aside>
          </div>

          <SyncStatus className={styles.mobileSync} />
        </div>
      </section>
      <MobileFooter role="operator" />
    </main>
  );
}
