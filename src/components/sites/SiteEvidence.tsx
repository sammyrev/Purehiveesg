/* eslint-disable @next/next/no-img-element -- Figma-exported dashboard assets are local SVGs. */
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { SiteTabs } from "./SiteTabs";
import { download_file } from "@/lib/api";
import { FileImg } from "@/components/FilePhoto";
import { day_label, time_label, type ApiPagination, type ApiRecord } from "@/lib/work_types";
import { useAppSelector } from "@/store/hooks";
import { query_string, useResource } from "@/store/useResource";
import { useSiteRoutes, type SiteRole } from "./siteRoutes";
import { useSiteInfo } from "./useSiteInfo";
import styles from "./SiteEvidence.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { useServerPagination, useKeepPrevious } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "chevron-down"
  | "chevron-left"
  | "contract"
  | "file"
  | "grid"
  | "logout"
  | "message"
  | "more"
  | "settings"
  | "sites"
  | "team"
  | "clipboard";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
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
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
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

type FilterKey = "all" | "pending" | "verified" | "rejected" | "not-mapped";
type EvidenceStatus = "verified" | "pending" | "rejected";
type EvidenceItem = {
  id: string;
  title: string;
  detail: string;
  mobileDetail: string;
  initials: string;
  person: string;
  time: string;
  requirement: string;
  status: EvidenceStatus;
  photo_url: string | null;
};
type EvidenceGroup = { label: string; items: EvidenceItem[] };

const ranges = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "All time", days: 0 },
];
const initials_of = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** One row of the list from a record. */
const to_item = (record: ApiRecord): EvidenceItem => {
  const person = record.submitter_name ?? "—";
  const photos = `${fmt_count(record.photo_count)} photo${record.photo_count === 1 ? "" : "s"}`;
  return {
    id: record.record_id,
    title: record.activity_name ?? "Evidence",
    detail: `${photos}${record.contract_reference ? ` · ${record.contract_reference}` : ""}`,
    mobileDetail: `${person.split(" ")[0]} · ${time_label(record.submitted_at)} · ${photos}`,
    initials: initials_of(person),
    person,
    time: time_label(record.submitted_at),
    requirement: record.mapped ? (record.contract_reference ?? "Mapped") : "Not mapped",
    status: record.state as EvidenceStatus,
    photo_url: record.first_file_url,
  };
};

function EvidenceBadge({ type, children }: { type: "requirement" | EvidenceStatus | "not-mapped"; children: ReactNode }) {
  const icon =
    type === "requirement"
      ? "evidence-tag-dot.svg"
      : type === "verified"
        ? "dot-active.svg"
        : type === "pending"
          ? "pending-dot.svg"
          : type === "rejected"
            ? "rejected-dot.svg"
            : "neutral-dot.svg";
  return (
    <span className={`${styles.badge} ${styles[`badge${type[0].toUpperCase()}${type.slice(1).replace("-", "")}`]}`}>
      <img src={`/assets/site-detail/${icon}`} alt="" />
      {children}
    </span>
  );
}

export function SiteEvidence({ role = "admin" }: { role?: SiteRole }) {
  const { site_id, routes } = useSiteRoutes(role);
  const token = useAppSelector((state) => state.auth.token);
  const info = useSiteInfo(site_id);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [dateOpen, setDateOpen] = useState(false);
  const [dateRange, setDateRange] = useState("All time");
  const [menuOpen, setMenuOpen] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);
  const [opened_at] = useState(() => Date.now());

  const range_days = ranges.find((range) => range.label === dateRange)?.days ?? 0;
  const from = range_days ? new Date(opened_at - range_days * 86_400_000).toISOString().slice(0, 10) : null;
  const [total_rows, set_total_rows] = useState(0);
  const paging = useServerPagination(total_rows, [site_id, activeFilter, dateRange].join("|"));
  const server_state = activeFilter === "pending" || activeFilter === "verified" || activeFilter === "rejected" ? activeFilter : null;
  const base = { site_id, from };
  const path = site_id
    ? `/api/evidence${query_string({ ...base, state: server_state, mapped: activeFilter === "not-mapped" ? false : null, with_counts: true, page: paging.page, page_size: paging.page_size })}`
    : null;
  const list = useResource<{ records: ApiRecord[]; pagination: ApiPagination; counts?: Record<string, number> }>(
    `site:evidence:${path}`,
    path,
  );
  const shown = useKeepPrevious(list.data);
  const loading = info.loading || (list.loading && !shown);
  const counts = shown?.counts;
  const count_all = counts?.all ?? 0,
    count_pending = counts?.pending ?? 0,
    count_verified = counts?.verified ?? 0,
    count_rejected = counts?.rejected ?? 0,
    count_unmapped = counts?.unmapped ?? 0;
  const fresh_total = list.data?.pagination?.total;
  if (fresh_total !== undefined && fresh_total !== total_rows) set_total_rows(fresh_total);
  const filters: Array<{ key: FilterKey; label: string; mobileLabel: string }> = [
    { key: "all", label: `All · ${fmt_count(count_all)}`, mobileLabel: `All ${fmt_count(count_all)}` },
    { key: "pending", label: `Pending · ${fmt_count(count_pending)}`, mobileLabel: `Pending ${fmt_count(count_pending)}` },
    { key: "verified", label: `Verified · ${fmt_count(count_verified)}`, mobileLabel: "Verified" },
    { key: "rejected", label: `Rejected · ${fmt_count(count_rejected)}`, mobileLabel: `Rejected ${fmt_count(count_rejected)}` },
    { key: "not-mapped", label: `Not mapped · ${fmt_count(count_unmapped)}`, mobileLabel: "Not mapped" },
  ];

  const visibleGroups = useMemo(() => {
    const groups: EvidenceGroup[] = [];
    (shown?.records ?? []).forEach((record) => {
      const label = (record.submitted_at ? `${day_label(record.submitted_at)}` : "Undated").toUpperCase();
      const group = groups.find((item) => item.label === label) ?? (groups.push({ label, items: [] }), groups[groups.length - 1]);
      group.items.push(to_item(record));
    });
    return groups.map((group) => ({ ...group, mobileLabel: group.label }));
  }, [shown]);

  useEffect(() => {
    if (!dateOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && datePickerRef.current?.contains(target)) return;
      setDateOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDateOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dateOpen]);

  return (
    <main className={styles.page}>
      <AdminSidebar role={role} />

      <section className={styles.main}>
        <header className={styles.topbar}>
          <p className={styles.breadcrumb}>
            {routes.sitesLabel} / {info.name} / Evidence
          </p>
          <GlobalSearch className={styles.globalSearch} icon="/assets/site-detail/search.svg" />
          <NotificationBell />
        </header>

        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="evidence" />
          ) : (
            <>
              <header className={styles.mobileEvidenceTop}>
                <Link className={styles.mobileBack} href={routes.site} aria-label="Back to site">
                  <Icon name="chevron-left" size={20} />
                </Link>
                <h1>Evidence · {info.name}</h1>
                <div className={styles.mobileMoreWrap}>
                  <button
                    className={styles.mobileMore}
                    type="button"
                    aria-label="More options"
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((open) => !open)}
                  >
                    <Icon name="more" size={20} />
                  </button>
                  {menuOpen ? (
                    <div className={styles.mobileMoreMenu} role="menu">
                      <Link href={routes.site} role="menuitem" onClick={() => setMenuOpen(false)}>
                        Open site
                      </Link>
                    </div>
                  ) : null}
                </div>
              </header>
              {menuOpen ? (
                <button className={styles.mobileMoreScrim} type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
              ) : null}

              <div className={styles.breadcrumbRow}>
                <Link href={routes.sites}>{routes.sitesLabel}</Link>
                <img src="/assets/site-detail/chevron-right.svg" alt="" />
                <Link href={routes.site}>{info.name}</Link>
              </div>
              <div className={styles.siteHeader}>
                <Link className={styles.backButton} href={routes.sites} aria-label="Back to sites">
                  <Icon name="chevron-left" size={20} />
                </Link>
                <div className={styles.siteIconTile}>
                  <img src="/assets/site-detail/building.svg" alt="" />
                </div>
                <div className={styles.siteHeaderCopy}>
                  <div className={styles.siteTitleRow}>
                    <h1>{info.name}</h1>
                    <span className={styles.activeBadge}>
                      <img src="/assets/site-detail/dot-active.svg" alt="" />
                      {info.active ? "Active" : "Archived"}
                    </span>
                  </div>
                  <div className={styles.siteMetaRow}>
                    <span>
                      <img src="/assets/site-detail/pin.svg" alt="" />
                      {info.address}
                    </span>
                    <span>
                      <img src="/assets/site-detail/contract.svg" alt="" />
                      {info.client_name}
                    </span>
                  </div>
                </div>
                <div className={styles.siteActions}>
                  {role === "admin" ? (
                    <Link className={styles.secondaryButton} href={routes.site}>
                      <img src="/assets/site-detail/edit.svg" alt="" />
                      Edit site
                    </Link>
                  ) : null}
                  <Link className={styles.primaryButton} href={`/${role}/reports/new`}>
                    <img src="/assets/site-detail/report.svg" alt="" />
                    Generate report
                  </Link>
                </div>
              </div>
              <div className={styles.desktopTabs}>
                <SiteTabs current="evidence" role={role} />
              </div>

              <div className={styles.filterRow}>
                <div className={styles.filterChips}>
                  {filters.map((filter) => (
                    <button
                      className={`${styles.filterChip} ${activeFilter === filter.key ? styles.filterChipActive : ""}`}
                      key={filter.key}
                      type="button"
                      onClick={() => setActiveFilter(filter.key)}
                    >
                      <span className={styles.desktopFilterLabel}>{filter.label}</span>
                      <span className={styles.mobileFilterLabel}>{filter.mobileLabel}</span>
                    </button>
                  ))}
                </div>
                <div className={styles.filterActions}>
                  <div className={styles.datePicker} ref={datePickerRef}>
                    <button
                      className={styles.dateButton}
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={dateOpen}
                      onClick={() => setDateOpen((open) => !open)}
                    >
                      <img src="/assets/site-detail/calendar.svg" alt="" />
                      <span>{dateRange}</span>
                      <img src="/assets/site-detail/chevron-down.svg" alt="" />
                    </button>
                    {dateOpen ? (
                      <div className={styles.dateMenu} role="listbox">
                        {ranges
                          .map((range) => range.label)
                          .map((option) => (
                            <button
                              key={option}
                              type="button"
                              role="option"
                              aria-selected={option === dateRange}
                              onClick={() => {
                                setDateRange(option);
                                setDateOpen(false);
                              }}
                            >
                              {option}
                            </button>
                          ))}
                      </div>
                    ) : null}
                  </div>
                  <button
                    className={styles.exportButton}
                    type="button"
                    onClick={() =>
                      run_in_background(download_file(`/api/exports/evidence?format=csv&site_id=${site_id}`, token, "evidence.csv"))
                    }
                  >
                    <img src="/assets/site-detail/export.svg" alt="" />
                    Export
                  </button>
                </div>
              </div>

              <div className={styles.groups}>
                {visibleGroups.length === 0 ? (
                  <EmptyBasket title="No evidence found" copy="Try a different filter or date range, or wait for new records." />
                ) : null}
                {visibleGroups.map((group) => (
                  <section className={styles.dayGroup} key={group.label}>
                    <div className={styles.dayHeader}>
                      <span className={styles.desktopDayLabel}>{group.label}</span>
                      <span className={styles.mobileDayLabel}>{group.mobileLabel}</span>
                    </div>
                    {group.items.map((item, index) => (
                      <Link
                        prefetch={false}
                        className={`${styles.evidenceRow} ${index === group.items.length - 1 ? styles.evidenceRowLast : ""}`}
                        href={routes.evidenceRecord(item.id)}
                        key={item.id}
                      >
                        <span className={styles.photoPlaceholder}>
                          <FileImg className={styles.evidencePhoto} src={item.photo_url} alt={`${item.title} evidence`} />
                        </span>
                        <span className={styles.evidenceCopy}>
                          <strong>
                            <span className={styles.desktopEvidenceTitle}>{item.title}</span>
                            <span className={styles.mobileEvidenceTitle}>{item.title}</span>
                          </strong>
                          <small className={styles.desktopEvidenceDetail}>{item.detail}</small>
                          <small className={styles.mobileEvidenceDetail}>{item.mobileDetail}</small>
                        </span>
                        <span className={styles.personCell}>
                          <span className={styles.evidenceAvatar}>{item.initials}</span>
                          <span>{item.person}</span>
                        </span>
                        <span className={styles.timeCell}>{item.time}</span>
                        <span className={styles.requirementCell}>
                          <EvidenceBadge type={item.requirement === "Not mapped" ? "not-mapped" : "requirement"}>
                            {item.requirement}
                          </EvidenceBadge>
                        </span>
                        <span className={styles.statusCell}>
                          <EvidenceBadge type={item.status}>{item.status[0].toUpperCase() + item.status.slice(1)}</EvidenceBadge>
                        </span>
                        <img className={styles.rowChevron} src="/assets/site-detail/evidence-chevron-right.svg" alt="" />
                      </Link>
                    ))}
                  </section>
                ))}
              </div>
              {paging.total > 0 ? <Pagination state={paging} noun="records" /> : null}
            </>
          )}
        </div>
      </section>
      <MobileFooter role={role} />
    </main>
  );
}
