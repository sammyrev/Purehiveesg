"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { cropStyle, records, site, statusLabel, type HistoryEntry } from "../data";
import styles from "./page.module.css";

type IconName = "back" | "camera" | "check" | "clock" | "link" | "pin" | "refresh" | "users" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  back: <path d="m15 5-7 7 7 7" />,
  camera: <path d="M4 8h3l2-3h6l2 3h3v11H4V8Zm8 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  clock: <path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 7v5l3 2" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  pin: <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
  refresh: <path d="M20 11a8 8 0 0 0-14.3-4.5M4 5v4h4m-4 4a8 8 0 0 0 14.3 4.5M20 19v-4h-4" />,
  users: <path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m8-9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const historyIcon: Record<HistoryEntry["kind"], IconName> = { submitted: "camera", verified: "check", rejected: "x" };

export default function OperatorEvidenceDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const record = records.find((entry) => entry.id === params?.id);
  const [active, setActive] = useState(0);

  if (!record) {
    return (
      <main className={styles.page}>
        <AdminSidebar role="operator" />
        <section className={styles.main}>
          <DashboardTopbar breadcrumb="My records" className={styles.topbar} />
          <div className={styles.content}>
            <div className={styles.notFound}>
              <h1>Record not found</h1>
              <p>We couldn&apos;t find {params?.id ?? "that record"} in your submissions.</p>
              <Link className={styles.backLink} href="/operator/records">Back to My records</Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const photoIndexes = Array.from({ length: record.photos }, (_, index) => index);
  const meta = (
    <div className={styles.chips}>
      <span><Icon name="clock" size={13} />{record.submittedAt}</span>
      <span><Icon name="users" size={13} />{record.submittedBy}</span>
      <span><Icon name="pin" size={13} />GPS verified</span>
    </div>
  );
  const linked = <div className={styles.linked}><Icon name="link" size={14} /><span>Linked to {record.linkedTo.replace(" · Meridian", " · Meridian contract")}</span></div>;
  const linkedDesktop = <div className={styles.linked}><Icon name="link" size={14} /><span>Linked to {record.linkedTo}</span></div>;
  const history = (
    <section className={styles.card} aria-label="History">
      <h2>History</h2>
      <ol className={styles.history}>
        {record.history.map((entry) => (
          <li className={styles[`history_${entry.kind}`]} key={entry.title}>
            <span className={styles.historyIcon}><Icon name={historyIcon[entry.kind]} size={entry.kind === "submitted" ? 12 : 13} /></span>
            <span className={styles.historyCopy}><strong>{entry.title}</strong><small>{entry.detail}</small></span>
          </li>
        ))}
      </ol>
    </section>
  );

  return (
    <main className={styles.page}>
      <AdminSidebar role="operator" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb={`My records / ${record.id}`} className={styles.topbar} />
        <header className={styles.mobileBar}>
          <button className={styles.mobileBack} type="button" onClick={() => router.push("/operator/records")} aria-label="Back to My records"><Icon name="back" size={18} /></button>
          <h1>Evidence {record.id}</h1>
          <span />
        </header>

        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <Link className={styles.headerBack} href="/operator/records" aria-label="Back to My records"><Icon name="back" size={18} /></Link>
            <div className={styles.headerCopy}><h1>{record.title}</h1><p>{record.id} · {site}</p></div>
            <span className={`${styles.pill} ${styles[`pill_${record.status}`]}`}>{statusLabel[record.status]}</span>
          </header>

          <div className={styles.layout}>
            <div className={styles.gallery}>
              <div className={styles.hero} style={cropStyle(record.images[active])} role="img" aria-label={`${record.images[active].alt} — photo ${active + 1} of ${record.photos}`} />
              <div className={styles.dots} aria-hidden="true">{photoIndexes.map((index) => <i className={index === active ? styles.dotOn : ""} key={index} />)}</div>
              <div className={styles.thumbs}>
                {photoIndexes.map((index) => (
                  <button className={index === active ? styles.thumbOn : ""} style={cropStyle(record.images[index])} type="button" key={index} onClick={() => setActive(index)} aria-label={`Show photo ${index + 1}: ${record.images[index].alt}`} aria-pressed={index === active} />
                ))}
              </div>
            </div>

            <div className={styles.side}>
              <div className={`${styles.mobileTitle}`}><h2>{record.title}</h2><p>{site}</p></div>
              <section className={`${styles.card} ${styles.metaCard}`}>
                {meta}
                <span className={styles.desktopOnly}>{linkedDesktop}</span>
                <span className={styles.mobileOnly}>{linked}</span>
                <dl className={styles.desktopOnly}>
                  <div><dt>Checklist</dt><dd>{record.checklist}</dd></div>
                  <div><dt>Notes</dt><dd>{record.notes}</dd></div>
                </dl>
              </section>
              {record.rejection ? (
                <div className={styles.rejection}>
                  <span>Tunde: “{record.rejection}”</span>
                  <Link href="/operator/record"><Icon name="refresh" size={14} />Redo</Link>
                </div>
              ) : null}
              {history}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
