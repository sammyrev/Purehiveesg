"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { EmptyBasket } from "@/components/EmptyBasket";
import { MobileFooter } from "@/components/MobileFooter";
import DemoSkeleton from "@/components/DemoSkeleton";
import { ApiError, download_file } from "@/lib/api";
import { run_in_background } from "@/lib/background";
import { fmt_count } from "@/lib/format";
import { day_label, state_label, time_label, type RecordState } from "@/lib/work_types";
import { useAppSelector } from "@/store/hooks";
import { query_string, useResource } from "@/store/useResource";
import styles from "./page.module.css";

type Counted = { name: string; records: number; verified: number };
type Activity = {
  period: { from: string; to: string };
  totals: { records: number; verified: number; pending: number; rejected: number; verified_rate: number | null };
  by_site: Counted[];
  by_activity: Counted[];
  by_day: { date: string; records: number }[];
  issues: { reported: number; assigned_open: number; resolved: number };
  recent: { record_id: string; site_name: string; activity_name: string | null; state: RecordState; submitted_at: string }[];
};

const ranges = [
  { id: 7, label: "7 days" },
  { id: 30, label: "30 days" },
  { id: 90, label: "90 days" },
] as const;

/** A YYYY-MM-DD for a day, in the person's own time zone. */
const date_text = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** "3 Dec" style label for the ends of the chart. */
const axis_label = (day: string): string =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(`${day}T12:00:00`));

/** Every day in the period, so quiet days show as empty bars rather than disappearing. */
const days_between = (from: string, to: string): string[] => {
  const days: string[] = [];
  for (let day = new Date(`${from}T12:00:00`); date_text(day) <= to; day = new Date(day.getTime() + 86_400_000)) days.push(date_text(day));
  return days;
};

function Breakdown({ title, rows }: { title: string; rows: Counted[] }) {
  return (
    <section className={styles.card}>
      <h2>{title}</h2>
      {rows.length ? (
        <ul className={styles.breakdown}>
          {rows.map((row) => (
            <li key={row.name}>
              <span className={styles.breakName}>
                <strong>{row.name}</strong>
                <small>
                  {fmt_count(row.records)} records · {fmt_count(row.verified)} verified
                </small>
              </span>
              <span className={styles.meter} aria-hidden="true">
                <i style={{ width: `${row.records ? Math.round((row.verified / row.records) * 100) : 0}%` }} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.muted}>Nothing in this period.</p>
      )}
    </section>
  );
}

export default function OperativeReportsPage() {
  const [range, set_range] = useState<number>(30);
  const [download_error, set_download_error] = useState<string | null>(null);
  const token = useAppSelector((state) => state.auth.token);
  const today = new Date();
  const to = date_text(today);
  const from = date_text(new Date(today.getTime() - (range - 1) * 86_400_000));
  const path = `/api/dashboard/my-activity${query_string({ from, to })}`;
  const report = useResource<Activity>(`my-activity:${from}:${to}`, path);
  const data = report.data;
  const totals = data?.totals;
  const days = data ? days_between(data.period.from, data.period.to) : [];
  const by_day = new Map((data?.by_day ?? []).map((row) => [row.date, row.records]));
  const peak = Math.max(1, ...days.map((day) => by_day.get(day) ?? 0));

  const download = async () => {
    set_download_error(null);
    try {
      await download_file(`/api/dashboard/my-activity/pdf${query_string({ from, to })}`, token, "my-activity.pdf");
    } catch (error) {
      set_download_error(error instanceof ApiError ? error.message : "We couldn't download that. Please try again.");
    }
  };

  return (
    <main className={styles.page}>
      <AdminSidebar role="operator" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb="My report" className={styles.topbar} />
        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <div>
              <h1>My activity report</h1>
              <p>Your own work: what you recorded, what was verified and the issues you handled.</p>
            </div>
            <button
              className={styles.download}
              type="button"
              disabled={!data || totals?.records === 0}
              onClick={() => run_in_background(download())}
            >
              Download PDF
            </button>
          </header>

          <div className={styles.ranges} role="tablist" aria-label="Period">
            {ranges.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={range === item.id}
                className={range === item.id ? styles.rangeOn : ""}
                onClick={() => set_range(item.id)}
              >
                Last {item.label}
              </button>
            ))}
          </div>
          {download_error ? (
            <p className={styles.error} role="alert">
              {download_error}
            </p>
          ) : null}

          {!data && !report.error ? <DemoSkeleton variant="list" /> : null}
          {report.error && !data ? (
            <p className={styles.error} role="alert">
              We couldn&apos;t load your report.{" "}
              <button type="button" className={styles.link} onClick={report.reload}>
                Try again
              </button>
            </p>
          ) : null}

          {data && totals && totals.records === 0 && data.issues.reported === 0 && data.issues.resolved === 0 ? (
            <div className={styles.emptyCard}>
              <EmptyBasket title="No activity in this period" copy="Record some work and your report will fill in here." />
              <Link className={styles.cta} href="/operative/record">
                Record work
              </Link>
            </div>
          ) : null}

          {data && totals && (totals.records > 0 || data.issues.reported > 0 || data.issues.resolved > 0) ? (
            <>
              <div className={styles.stats}>
                <div className={styles.stat}>
                  <small>Records</small>
                  <strong>{fmt_count(totals.records)}</strong>
                </div>
                <div className={styles.stat}>
                  <small>Verified</small>
                  <strong className={styles.good}>{fmt_count(totals.verified)}</strong>
                </div>
                <div className={styles.stat}>
                  <small>Waiting for review</small>
                  <strong>{fmt_count(totals.pending)}</strong>
                </div>
                <div className={styles.stat}>
                  <small>To redo</small>
                  <strong className={totals.rejected ? styles.warn : ""}>{fmt_count(totals.rejected)}</strong>
                </div>
                <div className={styles.stat}>
                  <small>Approval rate</small>
                  <strong>{totals.verified_rate === null ? "–" : `${totals.verified_rate}%`}</strong>
                </div>
              </div>

              <section className={styles.card}>
                <h2>Records per day</h2>
                <div
                  className={styles.bars}
                  role="img"
                  aria-label={`Records submitted each day from ${data.period.from} to ${data.period.to}`}
                >
                  {days.map((day) => {
                    const count = by_day.get(day) ?? 0;
                    return (
                      <span className={styles.barCol} key={day} title={`${day}: ${count}`}>
                        <i
                          style={{ height: `${count ? Math.max(6, Math.round((count / peak) * 100)) : 2}%` }}
                          className={count ? "" : styles.barEmpty}
                        />
                      </span>
                    );
                  })}
                </div>
                <div className={styles.barAxis}>
                  <span>{axis_label(data.period.from)}</span>
                  <span>{axis_label(data.period.to)}</span>
                </div>
              </section>

              <div className={styles.twoCols}>
                <Breakdown title="By site" rows={data.by_site} />
                <Breakdown title="By activity" rows={data.by_activity} />
              </div>

              <section className={styles.card}>
                <h2>Issues</h2>
                <div className={styles.issueRow}>
                  <span>
                    <strong>{fmt_count(data.issues.reported)}</strong>
                    <small>Reported by you</small>
                  </span>
                  <span>
                    <strong>{fmt_count(data.issues.resolved)}</strong>
                    <small>Fixed by you</small>
                  </span>
                  <span>
                    <strong>{fmt_count(data.issues.assigned_open)}</strong>
                    <small>Open and assigned to you</small>
                  </span>
                </div>
              </section>

              {data.recent.length ? (
                <section className={styles.card}>
                  <h2>Latest records</h2>
                  <ul className={styles.recent}>
                    {data.recent.map((row) => (
                      <li key={row.record_id}>
                        <Link href={`/operative/records/${row.record_id}`}>
                          <span>
                            <strong>{row.activity_name ?? "Inspection"}</strong>
                            <small>
                              {row.site_name} · {day_label(row.submitted_at)} {time_label(row.submitted_at)}
                            </small>
                          </span>
                          <em className={`${styles.pill} ${styles[`pill_${row.state}`] ?? ""}`}>{state_label[row.state]}</em>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </>
          ) : null}
        </div>
      </section>
      <MobileFooter role="operator" activeTab="records" />
    </main>
  );
}
