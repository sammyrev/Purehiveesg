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
import { download_file } from "@/lib/api";
import { useDebounced, useKeepPrevious, useServerPagination } from "@/lib/use_pagination";
import { Pagination } from "@/components/Pagination";
import { when_label, type ApiPagination, type ApiRecord } from "@/lib/work_types";
import { useAppSelector } from "@/store/hooks";
import { query_string, useResource } from "@/store/useResource";
import styles from "./page.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "chevron-down"
  | "clipboard"
  | "contract"
  | "file"
  | "filter"
  | "grid"
  | "logout"
  | "message"
  | "more"
  | "settings"
  | "sites"
  | "team";
type EvidenceStatus = "pending" | "verified" | "rejected";
type EvidenceFilter = "all" | EvidenceStatus | "not-mapped";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  filter: <path d="M4 6h16M7 12h10m-7 6h4" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: (
    <>
      <circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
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

type Option = { value: string; label: string };
type DateRange = "any" | "today" | "week" | "30d";

const dateOptions: Array<{ value: DateRange; label: string }> = [
  { value: "any", label: "Any time" },
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "30d", label: "Last 30 days" },
];

/** Earliest submitted time a range accepts; weeks start on Monday. */
const range_start = (range: DateRange): number => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (range === "any") return -Infinity;
  if (range === "week") start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  if (range === "30d") start.setDate(start.getDate() - 29);
  return start.getTime();
};

/** A filter chip that opens a list of options. The menu is fixed-positioned so the scrolling chip row doesn't clip it. */
function ScopeDropdown({
  allLabel,
  value,
  options,
  onChange,
}: {
  allLabel: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (!anchor) return;
    const close = (event?: Event) => {
      if (event && wrapRef.current?.contains(event.target as Node)) return;
      setAnchor(null);
    };
    const handlePointerDown = (event: MouseEvent | TouchEvent) => close(event);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    const handleResize = () => close();
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", close, true);
    };
  }, [anchor]);

  const choose = (next: string) => {
    onChange(next);
    setAnchor(null);
  };

  return (
    <div ref={wrapRef}>
      <button
        className={`${styles.scopeFilter} ${value ? styles.scopeFilterActive : ""}`}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setAnchor((current) => (current ? null : rect));
        }}
      >
        {selected?.label ?? allLabel}
        <Icon name="chevron-down" size={14} />
      </button>
      {anchor ? (
        <div className={styles.scopeMenu} role="listbox" style={{ top: anchor.bottom + 6, left: anchor.left }}>
          <button type="button" role="option" aria-selected={!value} onClick={() => choose("")}>
            {allLabel}
          </button>
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              onClick={() => choose(option.value)}
            >
              {option.label}
            </button>
          ))}
          {options.length === 0 ? <span className={styles.scopeMenuEmpty}>Nothing to filter by yet</span> : null}
        </div>
      ) : null}
    </div>
  );
}

const statusFilters: Array<{ key: EvidenceFilter; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "rejected", label: "Rejected" },
  { key: "not-mapped", label: "Not mapped" },
];

/** What the table needs from a server record. */
const evidence_status = (state: string): EvidenceStatus =>
  state === "verified" ? "verified" : state === "rejected" ? "rejected" : "pending";

const to_row = (record: ApiRecord) => ({
  id: record.record_id,
  site_id: record.site_id,
  contract_id: record.contract_id,
  submitter_id: record.submitter_user_id,
  submitted_ms: record.submitted_at ? new Date(record.submitted_at).getTime() : null,
  title: record.activity_name ?? "Inspection",
  site: record.site_name ?? "",
  location: when_label(record.submitted_at),
  person: record.submitter_name ?? "Operative",
  initials: (record.submitter_name ?? "O")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase(),
  submitted: when_label(record.submitted_at),
  mapped: record.mapped ? (record.contract_reference ?? "Mapped") : "Not mapped",
  status: evidence_status(record.state),
  photo_url: record.first_file_url,
});

function EvidenceBadge({ type, children }: { type: "mapped" | EvidenceStatus | "not-mapped"; children: ReactNode }) {
  const icon =
    type === "mapped"
      ? "evidence-tag-dot.svg"
      : type === "verified"
        ? "dot-active.svg"
        : type === "pending"
          ? "pending-dot.svg"
          : type === "rejected"
            ? "rejected-dot.svg"
            : "neutral-dot.svg";
  const className =
    type === "not-mapped"
      ? styles.badgeNotMapped
      : type === "mapped"
        ? styles.badgeMapped
        : styles[`badge${type[0].toUpperCase()}${type.slice(1)}`];
  return (
    <span className={`${styles.badge} ${className}`}>
      <img src={`/assets/site-detail/${icon}`} alt="" />
      {children}
    </span>
  );
}

export default function EvidencePage() {
  const token = useAppSelector((state) => state.auth.token);
  const [activeFilter, setActiveFilter] = useState<EvidenceFilter>("all");
  const [siteFilter, setSiteFilter] = useState("");
  const [contractFilter, setContractFilter] = useState("");
  const [operativeFilter, setOperativeFilter] = useState("");
  const [dateFilter, setDateFilter] = useState<DateRange>("any");
  const [query, setQuery] = useState("");

  const server_state = activeFilter === "pending" || activeFilter === "rejected" ? activeFilter : null;
  const search = useDebounced(query.trim());
  const since_ms = range_start(dateFilter);
  const since = Number.isFinite(since_ms)
    ? new Date(since_ms - new Date(since_ms).getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
    : null;
  const reset_key = [activeFilter, siteFilter, contractFilter, operativeFilter, dateFilter, search].join("|");
  const [total_rows, set_total_rows] = useState(0);
  const paging = useServerPagination(total_rows, reset_key);
  const path = `/api/evidence${query_string({ state: server_state, site_id: siteFilter, contract_id: contractFilter, submitter_id: operativeFilter, from: since, q: search, mapped: activeFilter === "not-mapped" ? false : null, with_counts: true, page: paging.page, page_size: paging.page_size })}`;
  const list = useResource<{ records: ApiRecord[]; pagination: ApiPagination; counts?: Record<string, number> }>(
    `evidence:list:${path}`,
    path,
  );
  const sites_res = useResource<{ sites: { site_id: string; name: string }[] }>("sites:all", "/api/sites?page_size=100");
  const contracts_res = useResource<{ contracts: { contract_id: string; reference: string }[] }>(
    "contracts:list:active",
    "/api/contracts?status=active&page_size=100",
  );
  const team_res = useResource<{ members: { user_id: string; full_name: string; role: string }[] }>("team:members", "/api/team");
  const loading = list.loading && !list.data && total_rows === 0;
  const fresh_total = list.data?.pagination?.total;
  if (fresh_total !== undefined && fresh_total !== total_rows) set_total_rows(fresh_total);
  const shown_counts = useKeepPrevious(list.data)?.counts;
  const statusTotals: Partial<Record<EvidenceFilter, number>> = {
    all: shown_counts?.all,
    pending: shown_counts?.pending,
    rejected: shown_counts?.rejected,
    "not-mapped": shown_counts?.unmapped,
  };
  const statusLabel = (filter: { key: EvidenceFilter; label: string }) => {
    const total = statusTotals[filter.key];
    return total === undefined ? filter.label : `${filter.label} · ${fmt_count(total)}`;
  };
  const shown = useKeepPrevious(list.data);
  const records = useMemo(() => shown?.records ?? [], [shown]);
  const visibleRows = useMemo(() => records.map(to_row), [records]);
  const siteOptions = useMemo(
    () =>
      (sites_res.data?.sites ?? [])
        .map((site) => ({ value: site.site_id, label: site.name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [sites_res.data],
  );
  const contractOptions = useMemo(
    () =>
      (contracts_res.data?.contracts ?? [])
        .map((contract) => ({ value: contract.contract_id, label: contract.reference }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [contracts_res.data],
  );
  const operativeOptions = useMemo(
    () =>
      (team_res.data?.members ?? [])
        .filter((member) => member.role === "operator")
        .map((member) => ({ value: member.user_id, label: member.full_name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [team_res.data],
  );
  const mobileRows = visibleRows;

  return (
    <main className={styles.page}>
      <AdminSidebar />

      <section className={styles.main}>
        <header className={styles.topbar}>
          <p className={styles.breadcrumb}>Evidence</p>
          <GlobalSearch className={styles.globalSearch} icon="/assets/site-detail/search.svg" />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="evidence" />
          ) : (
            <>
              <header className={styles.mobileEvidenceHeader}>
                <h1>Evidence</h1>
                <button type="button" aria-label="More evidence options">
                  <Icon name="more" size={20} />
                </button>
              </header>
              <div className={styles.pageHeader}>
                <div>
                  <h1>Evidence</h1>
                  <p>Every record across your sites.</p>
                </div>
                <button
                  className={styles.exportButton}
                  type="button"
                  onClick={() => run_in_background(download_file("/api/exports/evidence?format=csv", token, "evidence.csv"))}
                >
                  <img src="/assets/site-detail/export.svg" alt="" />
                  Export CSV
                </button>
              </div>

              <div className={styles.mobileSearch}>
                <label>
                  <img src="/assets/site-detail/search.svg" alt="" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search records"
                    aria-label="Search records"
                  />
                  <button type="button" aria-label="Filter evidence">
                    <Icon name="filter" size={18} />
                  </button>
                </label>
              </div>

              <div className={styles.filterToolbar}>
                <div className={styles.scopeFilters}>
                  <ScopeDropdown allLabel="All sites" value={siteFilter} options={siteOptions} onChange={setSiteFilter} />
                  <ScopeDropdown allLabel="All contracts" value={contractFilter} options={contractOptions} onChange={setContractFilter} />
                  <ScopeDropdown
                    allLabel="All operatives"
                    value={operativeFilter}
                    options={operativeOptions}
                    onChange={setOperativeFilter}
                  />
                  <ScopeDropdown
                    allLabel="Any time"
                    value={dateFilter === "any" ? "" : dateFilter}
                    options={dateOptions.filter((option) => option.value !== "any")}
                    onChange={(next) => setDateFilter((next || "any") as DateRange)}
                  />
                </div>
                <div className={styles.statusFilters}>
                  {statusFilters.map((filter) => (
                    <button
                      className={`${styles.statusFilter} ${activeFilter === filter.key ? styles.statusFilterActive : ""}`}
                      key={filter.key}
                      type="button"
                      onClick={() => setActiveFilter(filter.key)}
                    >
                      {statusLabel(filter)}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.mobileFilterChips}>
                {statusFilters.map((filter) => (
                  <button
                    className={`${styles.mobileFilterChip} ${activeFilter === filter.key ? styles.mobileFilterChipActive : ""}`}
                    key={filter.key}
                    type="button"
                    onClick={() => setActiveFilter(filter.key)}
                  >
                    {statusLabel(filter)}
                  </button>
                ))}
              </div>

              <section className={styles.tableCard}>
                {visibleRows.length > 0 ? (
                  <div className={styles.tableHeader}>
                    <span>Record</span>
                    <span>Operative</span>
                    <span>Submitted</span>
                    <span>Mapped to</span>
                    <span>Status</span>
                  </div>
                ) : null}
                {visibleRows.map((row) => (
                  <Link prefetch={false} className={styles.tableRow} href={`/admin/evidence/${row.id}`} key={row.id}>
                    <span className={styles.recordCell}>
                      <span className={styles.photoPlaceholder}>
                        <FileImg src={row.photo_url} alt={`${row.title} evidence`} />
                      </span>
                      <span>
                        <strong>{row.title}</strong>
                        <small>
                          {row.site} · {row.location}
                        </small>
                      </span>
                    </span>
                    <span className={styles.personCell}>
                      <span className={styles.avatar}>{row.initials}</span>
                      {row.person}
                    </span>
                    <span className={styles.submittedCell}>{row.submitted}</span>
                    <span className={styles.mappedCell}>
                      <EvidenceBadge type={row.mapped === "Not mapped" ? "not-mapped" : "mapped"}>{row.mapped}</EvidenceBadge>
                    </span>
                    <span className={styles.statusCell}>
                      <EvidenceBadge type={row.status}>{row.status[0].toUpperCase() + row.status.slice(1)}</EvidenceBadge>
                    </span>
                  </Link>
                ))}
                {visibleRows.length === 0 ? (
                  <EmptyBasket
                    title={
                      paging.total === 0 &&
                      !search &&
                      !siteFilter &&
                      !contractFilter &&
                      !operativeFilter &&
                      dateFilter === "any" &&
                      activeFilter === "all"
                        ? "No evidence yet"
                        : "No evidence matches"
                    }
                    copy={
                      paging.total === 0 &&
                      !search &&
                      !siteFilter &&
                      !contractFilter &&
                      !operativeFilter &&
                      dateFilter === "any" &&
                      activeFilter === "all"
                        ? "Records your operatives submit will appear here."
                        : "Try different filters."
                    }
                  />
                ) : null}
              </section>

              <div className={styles.mobileEvidenceList}>
                {mobileRows.map((row) => (
                  <Link prefetch={false} className={styles.mobileEvidenceCard} href={`/admin/evidence/${row.id}`} key={`mobile-${row.id}`}>
                    <span className={styles.mobilePhoto}>
                      <FileImg src={row.photo_url} alt={`${row.title} evidence`} />
                    </span>
                    <span className={styles.mobileEvidenceCopy}>
                      <strong>{row.title}</strong>
                      <small>
                        {row.site} · {row.location}
                      </small>
                    </span>
                    <EvidenceBadge type={row.status}>
                      {row.status === "verified" ? "Verified" : row.status === "rejected" ? "Rejected" : "Pending"}
                    </EvidenceBadge>
                  </Link>
                ))}
                {mobileRows.length === 0 ? (
                  <EmptyBasket
                    title={
                      paging.total === 0 &&
                      !search &&
                      !siteFilter &&
                      !contractFilter &&
                      !operativeFilter &&
                      dateFilter === "any" &&
                      activeFilter === "all"
                        ? "No evidence yet"
                        : "No evidence matches"
                    }
                    copy={
                      paging.total === 0 &&
                      !search &&
                      !siteFilter &&
                      !contractFilter &&
                      !operativeFilter &&
                      dateFilter === "any" &&
                      activeFilter === "all"
                        ? "Records your operatives submit will appear here."
                        : "Try different filters."
                    }
                  />
                ) : null}
              </div>
              {visibleRows.length > 0 || paging.total > 0 ? <Pagination state={paging} noun="records" /> : null}
            </>
          )}
        </div>
      </section>

      <MobileFooter />
    </main>
  );
}
