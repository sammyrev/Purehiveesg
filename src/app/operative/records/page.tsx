"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { MobileFooter } from "@/components/MobileFooter";
import { FileThumb } from "@/components/FilePhoto";
import { day_label, short_ref, state_label, time_label, type ApiPagination, type ApiRecord, type RecordState } from "@/lib/work_types";
import { query_string, useResource } from "@/store/useResource";
import styles from "./page.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { useServerPagination, useKeepPrevious } from "@/lib/use_pagination";
import DemoSkeleton from "@/components/DemoSkeleton";
import { fmt_count } from "@/lib/format";

type IconName = "calendar" | "chevron-down" | "chevron-right" | "refresh";

const iconPaths: Record<IconName, ReactNode> = {
  calendar: <path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-1 5h16M8 3v4m8-4v4" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  refresh: <path d="M20 11a8 8 0 0 0-14.3-4.5M4 5v4h4m-4 4a8 8 0 0 0 14.3 4.5M20 19v-4h-4" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

type FilterId = "all" | "pending" | "verified" | "rejected";
const filters: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "verified", label: "Verified" },
  { id: "rejected", label: "Rejected" },
];

function StatusPill({ status }: { status: RecordState }) {
  return <span className={`${styles.pill} ${styles[`pill_${status}`]}`}>{state_label[status]}</span>;
}

export default function OperatorRecordsPage() {
  const [filter, setFilter] = useState<FilterId>("all");
  const [total_rows, set_total_rows] = useState(0);
  const paging = useServerPagination(total_rows, filter);
  const path = `/api/evidence${query_string({ mine: true, submitted_only: true, state: filter === "all" ? null : filter, page: paging.page, page_size: paging.page_size })}`;
  const list = useResource<{ records: ApiRecord[]; pagination: ApiPagination }>(`evidence:mine:${path}`, path);
  const shown = useKeepPrevious(list.data);
  const fresh_total = list.data?.pagination?.total;
  if (fresh_total !== undefined && fresh_total !== total_rows) set_total_rows(fresh_total);
  const visible = (shown?.records ?? []).filter((record) => record.state !== "draft" && record.state !== "abandoned");
  const rejected = visible.find((record) => record.state === "rejected");
  const days = Array.from(new Set(visible.map((record) => day_label(record.submitted_at))));
  const site = visible[0]?.site_name ?? "your sites";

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
              <p className={styles.mobileOnly}>{site}</p>
            </div>
          </header>

          <div className={styles.filters} role="tablist" aria-label="Filter records">
            {filters.map((item) => (
              <button
                className={item.id === filter ? styles.filterOn : ""}
                type="button"
                role="tab"
                aria-selected={item.id === filter}
                key={item.id}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {rejected ? (
            <div className={`${styles.rejectedBanner} ${styles.desktopOnly}`}>
              <FileThumb className={styles.bannerThumb} src={rejected.first_file_url} alt="First photo" />
              <span className={styles.bannerCopy}>
                <strong>
                  {rejected.activity_name ?? "Inspection"} was rejected · {day_label(rejected.submitted_at)}
                </strong>
                <small>Your supervisor: “{rejected.decision_reason}”</small>
              </span>
              <Link className={styles.redoNow} href={`/operative/records/${rejected.record_id}`}>
                <Icon name="refresh" size={14} />
                Redo now
              </Link>
            </div>
          ) : null}

          <div className={styles.desktopList}>
            {visible.length ? (
              <ul className={`${styles.list} ${styles.desktopOnly}`}>
                {visible.map((record) => (
                  <li key={record.record_id}>
                    <Link className={styles.row} href={`/operative/records/${record.record_id}`}>
                      <FileThumb className={styles.thumb} src={record.first_file_url} alt="First photo" />
                      <span className={styles.rowCopy}>
                        <strong>{record.activity_name ?? "Inspection"}</strong>
                        <small>
                          {fmt_count(record.photo_count)} photos · {short_ref("EV", record.record_id)}
                        </small>
                      </span>
                      <span className={styles.when}>
                        {day_label(record.submitted_at)} {time_label(record.submitted_at)}
                      </span>
                      <StatusPill status={record.state} />
                      <Icon name="chevron-right" size={16} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : list.loading || list.error ? (
              list.loading && !shown ? (
                <div className={styles.desktopOnly}>
                  <DemoSkeleton variant="list" />
                </div>
              ) : (
                <p className={`${styles.empty} ${styles.desktopOnly}`}>{list.error}</p>
              )
            ) : (
              <div className={`${styles.emptyCard} ${styles.desktopOnly}`}>
                <EmptyBasket title="No records yet" copy="Work you record will appear here." />
              </div>
            )}
          </div>

          <div className={styles.mobileList}>
            {days.map((day) => (
              <section key={day} aria-label={day}>
                <h2 className={styles.dayLabel}>{day}</h2>
                <ul className={styles.cards}>
                  {visible
                    .filter((record) => day_label(record.submitted_at) === day)
                    .map((record) => (
                      <li className={`${styles.card} ${record.state === "rejected" ? styles.cardRejected : ""}`} key={record.record_id}>
                        <Link className={styles.cardMain} href={`/operative/records/${record.record_id}`}>
                          <FileThumb className={styles.thumb} src={record.first_file_url} alt="First photo" />
                          <span className={styles.rowCopy}>
                            <strong>{record.activity_name ?? "Inspection"}</strong>
                            <small>
                              {fmt_count(record.photo_count)} photos · {time_label(record.submitted_at)}
                            </small>
                          </span>
                          <StatusPill status={record.state} />
                        </Link>
                        {record.state === "rejected" && record.decision_reason ? (
                          <div className={styles.cardNote}>
                            <span>Your supervisor: “{record.decision_reason}”</span>
                            <Link className={styles.redoSmall} href={`/operative/records/${record.record_id}`}>
                              Redo
                            </Link>
                          </div>
                        ) : null}
                      </li>
                    ))}
                </ul>
              </section>
            ))}
            {list.loading && !shown ? (
              <DemoSkeleton variant="list" />
            ) : list.error ? (
              <p className={styles.empty} role="alert">
                {list.error}
              </p>
            ) : visible.length === 0 ? (
              <div className={styles.emptyCard}>
                <EmptyBasket title="No records yet" copy="Work you record will appear here." />
              </div>
            ) : null}
          </div>
          {paging.total > 0 ? <Pagination state={paging} noun="records" /> : null}
        </div>
      </section>
      <MobileFooter role="operator" activeTab="records" />
    </main>
  );
}
