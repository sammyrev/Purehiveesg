"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { MobileFooter } from "@/components/MobileFooter";
import { cropStyle, filters, records, site, statusLabel, type EvidenceRecord, type FilterId } from "./data";
import styles from "./page.module.css";

type IconName = "calendar" | "chevron-down" | "chevron-right" | "refresh";

const iconPaths: Record<IconName, ReactNode> = {
  calendar: <path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-1 5h16M8 3v4m8-4v4" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  refresh: <path d="M20 11a8 8 0 0 0-14.3-4.5M4 5v4h4m-4 4a8 8 0 0 0 14.3 4.5M20 19v-4h-4" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

function StatusPill({ status }: { status: EvidenceRecord["status"] }) {
  return <span className={`${styles.pill} ${styles[`pill_${status}`]}`}>{statusLabel[status]}</span>;
}

export default function OperatorRecordsPage() {
  const [filter, setFilter] = useState<FilterId>("all");
  const visible = records.filter((record) => filter === "all" || record.status === filter);
  const rejected = records.find((record) => record.status === "rejected");
  const days = Array.from(new Set(visible.map((record) => record.day)));

  return (
    <main className={styles.page}>
      <AdminSidebar role="operator" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb="My records" className={styles.topbar} />
        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <div>
              <h1>My records</h1>
              <p className={styles.desktopOnly}>Everything you&apos;ve submitted at {site}.</p>
              <p className={styles.mobileOnly}>{site} · this week</p>
            </div>
            <button className={`${styles.weekButton} ${styles.desktopOnly}`} type="button"><Icon name="calendar" size={14} />This week<Icon name="chevron-down" size={14} /></button>
          </header>

          <div className={styles.filters} role="tablist" aria-label="Filter records">
            {filters.map((item) => (
              <button className={item.id === filter ? styles.filterOn : ""} type="button" role="tab" aria-selected={item.id === filter} key={item.id} onClick={() => setFilter(item.id)}>{item.label}</button>
            ))}
          </div>

          {rejected ? (
            <div className={`${styles.rejectedBanner} ${styles.desktopOnly}`}>
              <span className={styles.bannerThumb} style={cropStyle(rejected.images[0])} role="img" aria-label={rejected.images[0].alt} />
              <span className={styles.bannerCopy}><strong>{rejected.title} was rejected · {rejected.day}</strong><small>Tunde: “{rejected.rejection}”</small></span>
              <Link className={styles.redoNow} href="/operator/record"><Icon name="refresh" size={14} />Redo now</Link>
            </div>
          ) : null}

          <div className={styles.desktopList}>
            {visible.length ? (
              <ul className={`${styles.list} ${styles.desktopOnly}`}>
                {visible.map((record) => (
                  <li key={record.id}>
                    <Link className={styles.row} href={`/operator/records/${record.id}`}>
                      <span className={styles.thumb} style={cropStyle(record.images[0])} role="img" aria-label={record.images[0].alt} />
                      <span className={styles.rowCopy}><strong>{record.title}</strong><small>{record.summary}</small></span>
                      <span className={styles.when}>{record.day.split(" ")[0]} {record.time}</span>
                      <StatusPill status={record.status} />
                      <Icon name="chevron-right" size={16} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className={`${styles.empty} ${styles.desktopOnly}`}>Nothing here yet.</p>}
          </div>

          <div className={styles.mobileList}>
            {days.map((day) => (
              <section key={day} aria-label={day}>
                <h2 className={styles.dayLabel}>{day === "Today" ? "Today" : "Friday 5 Dec"}</h2>
                <ul className={styles.cards}>
                  {visible.filter((record) => record.day === day).map((record) => (
                    <li className={`${styles.card} ${record.status === "rejected" ? styles.cardRejected : ""}`} key={record.id}>
                      <Link className={styles.cardMain} href={`/operator/records/${record.id}`}>
                        <span className={styles.thumb} style={cropStyle(record.images[0])} role="img" aria-label={record.images[0].alt} />
                        <span className={styles.rowCopy}><strong>{record.mobileTitle}</strong><small>{record.mobileSummary}</small></span>
                        <StatusPill status={record.status} />
                      </Link>
                      {record.rejection ? (
                        <div className={styles.cardNote}>
                          <span>Tunde: “{record.rejection}”</span>
                          <Link className={styles.redoSmall} href="/operator/record">Redo</Link>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {visible.length === 0 ? <p className={styles.empty}>Nothing here yet.</p> : null}
          </div>
        </div>
      </section>
      <MobileFooter role="operator" activeTab="records" />
    </main>
  );
}
