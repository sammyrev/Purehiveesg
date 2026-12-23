/* eslint-disable @next/next/no-img-element -- local dashboard assets are used for evidence thumbnails and icons. */
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { FileImg } from "@/components/FilePhoto";
import { ApiError } from "@/lib/api";
import { when_label, type ApiRecord } from "@/lib/work_types";
import { useAction, useResource } from "@/store/useResource";
import styles from "./page.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName = "check" | "chevron-down" | "chevron-left" | "more";

const iconPaths: Record<IconName, ReactNode> = {
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  more: (
    <>
      <circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
};

function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

type QueueSite = string;

type QueueRow = {
  id: string;
  title: string;
  site: string;
  siteKey: QueueSite;
  detail: string;
  mobileDetail: string;
  mapped: string;
  person: string;
  initials: string;
  time: string;
  age: number;
  photo_url: string | null;
  revision: number;
};

/** The queue row for a server record. */
const to_row = (record: ApiRecord): QueueRow => {
  const photos = record.photo_count ?? 0;
  const detail = `${fmt_count(photos)} photo${photos === 1 ? "" : "s"}`;
  const person = record.submitter_name ?? "Operative";
  return {
    id: record.record_id,
    title: record.activity_name ?? "Inspection",
    site: record.site_name ?? "",
    siteKey: record.site_name ?? "",
    detail,
    mobileDetail: detail,
    mapped: record.mapped ? (record.contract_reference ?? "Mapped") : "Not mapped",
    person,
    initials: person
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    time: when_label(record.submitted_at),
    age: new Date(record.submitted_at ?? 0).getTime(),
    photo_url: record.first_file_url,
    revision: record.current_revision,
  };
};

const sortOptions = ["Oldest first", "Newest first"] as const;
type SortOption = (typeof sortOptions)[number];

export default function SupervisorVerifyEvidencePage() {
  const act = useAction();
  const queue_res = useResource<{ records: ApiRecord[] }>("evidence:queue", "/api/evidence?state=pending&page_size=100");
  const loading = queue_res.loading && !queue_res.data;
  const queue = useMemo(() => (queue_res.data?.records ?? []).map(to_row), [queue_res.data]);
  const [siteFilter, setSiteFilter] = useState<QueueSite>("all");
  const [notMappedOnly, setNotMappedOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>("Oldest first");
  const [sortOpen, setSortOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && sortRef.current?.contains(target)) return;
      setSortOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSortOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [sortOpen]);

  const waitingTotal = queue.length;
  const site_names = useMemo(() => [...new Set(queue.map((row) => row.siteKey))], [queue]);
  const siteFilters = [
    { key: "all", label: "All my sites", mobileLabel: "All" },
    ...site_names.map((name) => ({ key: name, label: name, mobileLabel: name })),
  ];
  const matches = (row: QueueRow, key: string) => key === "all" || row.siteKey === key;
  const countFor = (key: string) => queue.filter((row) => matches(row, key)).length;
  const notMappedCount = queue.filter((row) => row.mapped === "Not mapped").length;

  const rows = useMemo(() => {
    const filtered = queue.filter((row) => matches(row, siteFilter) && (!notMappedOnly || row.mapped === "Not mapped"));
    return [...filtered].sort((a, b) => (sort === "Oldest first" ? a.age - b.age : b.age - a.age));
  }, [queue, siteFilter, notMappedOnly, sort]);

  const paging = usePagination(rows, `${siteFilter}|${notMappedOnly}|${sort}`);
  const visibleSelected = paging.rows.filter((row) => selected.includes(row.id)).map((row) => row.id);

  /** Approves each chosen record in turn using the revision on screen; the server's refusal (stale, blocked, own work) is shown. Rejecting needs a reason, so it opens the record. */
  const approve = async (ids: string[]) => {
    setProblem(null);
    for (const id of ids) {
      const row = queue.find((item) => item.id === id);
      if (!row) continue;
      try {
        await act({
          method: "POST",
          path: `/api/evidence/${id}/review`,
          body: { revision_number: row.revision, decision: "approve", reason: null },
          invalidate: ["evidence", "dashboard"],
        });
        setSelected((current) => current.filter((item) => item !== id));
      } catch (error) {
        setProblem(`${row.title}: ${error instanceof ApiError ? error.message : "could not be approved."}`);
        return;
      }
    }
  };
  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return (
    <main className={styles.page}>
      <AdminSidebar role="supervisor" />

      <section className={styles.main}>
        <header className={styles.topbar}>
          <p className={styles.breadcrumb}>Verify evidence</p>
          <GlobalSearch className={styles.globalSearch} icon="/assets/site-detail/search.svg" />
          <NotificationBell />
        </header>

        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="evidence" />
          ) : (
            <>
              <header className={styles.mobileHeader}>
                <Link className={styles.mobileBack} href="/supervisor/dashboard" aria-label="Back to dashboard">
                  <Icon name="chevron-left" size={20} />
                </Link>
                <h1>Verify evidence</h1>
                <button type="button" aria-label="More options">
                  <Icon name="more" size={20} />
                </button>
              </header>

              <div className={styles.pageHeader}>
                <div>
                  <h1>Verify evidence</h1>
                  <p>
                    {fmt_count(waitingTotal)} records waiting · {sort === "Oldest first" ? "oldest" : "newest"} first. Approved records
                    count towards contract requirements.
                  </p>
                </div>
                <div className={styles.sortPicker} ref={sortRef}>
                  <button
                    className={styles.sortButton}
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={sortOpen}
                    onClick={() => setSortOpen((open) => !open)}
                  >
                    {sort}
                    <Icon name="chevron-down" size={14} />
                  </button>
                  {sortOpen ? (
                    <div className={styles.sortMenu} role="listbox">
                      {sortOptions.map((option) => (
                        <button
                          key={option}
                          type="button"
                          role="option"
                          aria-selected={option === sort}
                          onClick={() => {
                            setSort(option);
                            setSortOpen(false);
                          }}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className={styles.filterRow}>
                <div className={styles.siteChips}>
                  {siteFilters.map((filter) => (
                    <button
                      className={`${styles.chip} ${siteFilter === filter.key ? styles.chipActive : ""}`}
                      key={filter.key}
                      type="button"
                      aria-pressed={siteFilter === filter.key}
                      onClick={() => setSiteFilter(filter.key)}
                    >
                      <span className={styles.desktopOnly}>{filter.label}</span>
                      <span className={styles.mobileOnly}>{filter.mobileLabel}</span> · {countFor(filter.key)}
                    </button>
                  ))}
                  <button
                    className={`${styles.chip} ${styles.mobileOnly} ${notMappedOnly ? styles.chipActive : ""}`}
                    type="button"
                    aria-pressed={notMappedOnly}
                    onClick={() => setNotMappedOnly((on) => !on)}
                  >
                    Not mapped · {fmt_count(notMappedCount)}
                  </button>
                </div>
                <button
                  className={`${styles.chip} ${styles.notMappedChip} ${notMappedOnly ? styles.chipActive : ""}`}
                  type="button"
                  aria-pressed={notMappedOnly}
                  onClick={() => setNotMappedOnly((on) => !on)}
                >
                  Not mapped · {fmt_count(notMappedCount)}
                </button>
              </div>

              {visibleSelected.length > 0 ? (
                <div className={styles.bulkBar} role="region" aria-label="Bulk actions">
                  <label className={styles.bulkSelect}>
                    <input
                      className={styles.checkbox}
                      type="checkbox"
                      checked
                      onChange={() => setSelected([])}
                      aria-label="Clear selection"
                    />
                    <span>{fmt_count(visibleSelected.length)} selected</span>
                  </label>
                  <div className={styles.bulkActions}>
                    <button className={styles.bulkApprove} type="button" onClick={() => run_in_background(approve(visibleSelected))}>
                      <Icon name="check" size={14} />
                      Approve {fmt_count(visibleSelected.length)}
                    </button>
                  </div>
                </div>
              ) : null}

              <section className={styles.list} aria-label="Evidence awaiting verification">
                {paging.rows.map((row) => {
                  const isSelected = selected.includes(row.id);
                  return (
                    <article className={`${styles.row} ${isSelected ? styles.rowSelected : ""}`} key={row.id}>
                      <input
                        className={`${styles.checkbox} ${styles.rowCheckbox}`}
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggle(row.id)}
                        aria-label={`Select ${row.title}`}
                      />
                      <Link className={styles.record} href={`/supervisor/evidence/${row.id}`}>
                        <span className={styles.photo}>
                          <FileImg src={row.photo_url} alt={`${row.title} evidence`} />
                        </span>
                        <span className={styles.recordCopy}>
                          <strong>{row.title}</strong>
                          <small className={styles.desktopOnly}>
                            {row.site} · {row.detail}
                          </small>
                          <small className={styles.mobileOnly}>
                            {row.site} · {row.time}
                          </small>
                          <small className={styles.mobileOnly}>
                            {row.person} · {row.mobileDetail}
                          </small>
                          <span className={`${styles.badge} ${row.mapped === "Not mapped" ? styles.badgeNotMapped : styles.badgeMapped}`}>
                            <img
                              src={`/assets/site-detail/${row.mapped === "Not mapped" ? "neutral-dot.svg" : "evidence-tag-dot.svg"}`}
                              alt=""
                            />
                            {row.mapped}
                          </span>
                        </span>
                      </Link>
                      <span className={styles.person}>
                        <span className={styles.avatar}>{row.initials}</span>
                        {row.person}
                      </span>
                      <span className={styles.time}>{row.time}</span>
                      <span className={styles.actions}>
                        <Link className={styles.rejectButton} href={`/supervisor/evidence/${row.id}`}>
                          Review
                        </Link>
                        <button className={styles.approveButton} type="button" onClick={() => run_in_background(approve([row.id]))}>
                          <Icon name="check" size={14} />
                          Approve
                        </button>
                      </span>
                    </article>
                  );
                })}
                {problem ? (
                  <div className={styles.emptyState} role="alert">
                    {problem}
                  </div>
                ) : null}
                {rows.length === 0 ? (
                  <EmptyBasket
                    title={queue.length === 0 ? "All caught up" : "No records match"}
                    copy={queue.length === 0 ? "Nothing is waiting for you to verify." : "Try a different filter."}
                  />
                ) : null}
              </section>
              {rows.length > 0 ? <Pagination state={paging} noun="records" /> : null}
            </>
          )}
        </div>
      </section>

      <MobileFooter role="supervisor" />
    </main>
  );
}
