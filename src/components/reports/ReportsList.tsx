"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { ApiError, download_file, new_idempotency_key } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";
import { useAction, useResource } from "@/store/useResource";
import shell from "@/app/admin/dashboard/page.module.css";
import { reportsRoot, type ReportRole } from "./reportRoutes";
import styles from "./ReportsList.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "bell"
  | "calendar"
  | "chevron-down"
  | "contract"
  | "download"
  | "file"
  | "grid"
  | "logout"
  | "message"
  | "more"
  | "plus"
  | "settings"
  | "sites"
  | "team"
  | "clipboard";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  calendar: <path d="M5 4h14v16H5V4Zm3-2v4m8-4v4M5 9h14" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  download: <path d="M12 4v10m0 0 4-4m-4 4-4-4M5 17v3h14v-3" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <path d="M6 12h.01M12 12h.01M18 12h.01" />,
  plus: <path d="M12 5v14M5 12h14" />,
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
      className={shell.icon}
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

type ReportFilter = "all" | "generated" | "drafts";
type ReportStatus = "Shared" | "Generated" | "Draft";
type ReportRow = {
  id: string;
  title: string;
  subtitle: string;
  mobileTitle: string;
  mobileMeta: string;
  sites: string;
  period: string;
  initials: string;
  created: string;
  status: ReportStatus;
  filter: Exclude<ReportFilter, "all">;
};

const filters: Array<{ key: ReportFilter; label: string }> = [
  { key: "all", label: "All reports" },
  { key: "generated", label: "Generated" },
  { key: "drafts", label: "Drafts" },
];

type ApiReport = {
  report_id: string;
  contract_id: string;
  title: string;
  site_ids: string[];
  period_start: string;
  period_end: string;
  status: string;
  generated_at: string | null;
};
type ApiContract = { contract_id: string; name: string; reference: string };
type DashboardLite = {
  coverage: { by_contract: { contract_id: string; coverage_percent: number | null }[] };
  due_reports: { contract_id: string; reference: string; next_report_due: { due_date: string } }[];
};

const short = (date: string): string => new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function ReportsList({ role = "admin" }: { role?: ReportRole }) {
  const reportsPath = reportsRoot(role);
  const token = useAppSelector((state) => state.auth.token);
  const list = useResource<{ reports: ApiReport[] }>("reports:list", "/api/reports?page_size=100");
  const contracts = useResource<{ contracts: ApiContract[] }>("contracts:list:active", "/api/contracts?status=active&page_size=100");
  const dash = useResource<DashboardLite>("dashboard:me", "/api/dashboard");
  const loading = list.loading && !list.data;
  const allCount = useResource<{ pagination: { total: number } }>("reports:count:all", "/api/reports?page_size=1");
  const generatedCount = useResource<{ pagination: { total: number } }>(
    "reports:count:generated",
    "/api/reports?status=generated&page_size=1",
  );
  const all_total = allCount.data?.pagination.total;
  const generated_total = generatedCount.data?.pagination.total;
  const filterTotals: Record<ReportFilter, number | undefined> = {
    all: all_total,
    generated: generated_total,
    drafts: all_total === undefined || generated_total === undefined ? undefined : all_total - generated_total,
  };
  const [opened_at] = useState(() => Date.now());
  const reports: ReportRow[] = (list.data?.reports ?? []).map((report) => {
    const contract = contracts.data?.contracts.find((item) => item.contract_id === report.contract_id);
    const generated = report.status === "generated";
    const count = report.site_ids.length;
    return {
      id: report.report_id,
      title: report.title,
      subtitle: contract?.name ?? "",
      mobileTitle: report.title,
      mobileMeta: `${contract?.reference ?? ""} · ${short(report.period_end)}`,
      sites: `${count} site${count === 1 ? "" : "s"}`,
      period: `${short(report.period_start)}–${short(report.period_end)}`,
      initials: "",
      created: generated && report.generated_at ? short(report.generated_at.slice(0, 10)) : "Draft",
      status: generated ? "Generated" : "Draft",
      filter: generated ? "generated" : "drafts",
    };
  });
  const dueSoon = (dash.data?.due_reports ?? []).slice(0, 3).map((due) => {
    const percent = dash.data?.coverage.by_contract.find((row) => row.contract_id === due.contract_id)?.coverage_percent;
    const days = Math.ceil((new Date(`${due.next_report_due.due_date}T12:00:00`).getTime() - opened_at) / 86_400_000);
    return {
      title: `${due.reference} report`,
      client: "",
      mobileMeta: `Due ${short(due.next_report_due.due_date)}`,
      due: `due ${short(due.next_report_due.due_date)}`,
      ready: percent == null ? "—" : `${Math.round(percent)}%`,
      tone: days <= 7 ? "urgent" : "normal",
      href: `${reportsPath}/new`,
    };
  });
  const [filter, setFilter] = useState<ReportFilter>("all");
  const act = useAction();
  const [busy_id, set_busy_id] = useState<string | null>(null);
  const [notice, set_notice] = useState("");

  /** WHAT: downloads a report as a PDF. A draft is generated first (that is what finalises it), then downloaded. */
  const download_pdf = async (report: ReportRow) => {
    set_busy_id(report.id);
    set_notice("");
    try {
      if (report.status === "Draft")
        await act({
          method: "POST",
          path: `/api/reports/${report.id}/generate`,
          idempotency_key: new_idempotency_key(),
          invalidate: ["reports", "dashboard", "audit"],
        });
      await download_file(`/api/reports/${report.id}/download?format=pdf`, token, "report.pdf");
    } catch (error) {
      set_notice(error instanceof ApiError ? error.message : "The PDF could not be downloaded. Please try again.");
    } finally {
      set_busy_id(null);
    }
  };

  const visibleReports = filter === "all" ? reports : reports.filter((report) => report.filter === filter);
  const paging = usePagination(visibleReports, filter);

  return (
    <main className={shell.page}>
      <AdminSidebar role={role} />
      <section className={shell.main}>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>Reports</p>
          <GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="reports" />
          ) : (
            <>
              <header className={styles.mobileReportsHeader}>
                <span aria-hidden="true" />
                <h1>Reports</h1>
                <button type="button" aria-label="More report options">
                  <Icon name="more" size={20} />
                </button>
              </header>
              <div className={styles.pageHeader}>
                <div>
                  <h1>Reports</h1>
                  <p>Client-ready evidence packs built from verified records.</p>
                </div>
                <Link className={styles.generateButton} href={`${reportsPath}/new`}>
                  <Icon name="plus" size={16} />
                  Generate report
                </Link>
              </div>
              <section className={styles.dueSoon}>
                <span className={styles.sectionLabel}>Due soon</span>
                <div className={styles.dueGrid}>
                  {dueSoon.map((report) => (
                    <article className={`${styles.dueCard} ${report.tone === "urgent" ? styles.dueCardUrgent : ""}`} key={report.title}>
                      <span className={`${styles.dueIcon} ${report.tone === "urgent" ? styles.dueIconUrgent : ""}`}>
                        <Icon name="calendar" size={17} />
                      </span>
                      <div className={styles.dueCopy}>
                        <strong>{report.title}</strong>
                        <small className={styles.desktopDueMeta}>{report.due}</small>
                        <small className={styles.mobileDueMeta}>{report.mobileMeta}</small>
                      </div>
                      <div className={styles.dueReady}>
                        <strong>{report.ready}</strong>
                        <small>ready</small>
                      </div>
                      <Link className={styles.buildButton} href={report.href}>
                        Build
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
              <div className={styles.filters}>
                {filters.map((item) => (
                  <button
                    className={`${styles.filterChip} ${filter === item.key ? styles.filterChipActive : ""}`}
                    type="button"
                    key={item.key}
                    onClick={() => setFilter(item.key)}
                  >
                    {filterTotals[item.key] === undefined ? item.label : `${item.label} · ${filterTotals[item.key]}`}
                  </button>
                ))}
              </div>
              {notice ? (
                <div className={styles.notice} role="status">
                  {notice}
                </div>
              ) : null}
              <section className={styles.reportsTable} aria-label="Reports history">
                {visibleReports.length > 0 ? (
                  <div className={styles.tableHeader}>
                    <span>Report</span>
                    <span>Sites</span>
                    <span>Period</span>
                    <span>Created</span>
                    <span>Status</span>
                    <span aria-hidden="true" />
                  </div>
                ) : null}
                {paging.rows.map((report) => (
                  <div className={styles.tableRow} key={report.id}>
                    <div className={styles.reportCell}>
                      <span className={styles.reportIcon}>
                        <Icon name="file" size={17} />
                      </span>
                      <span>
                        <strong>{report.title}</strong>
                        <small>{report.subtitle}</small>
                      </span>
                    </div>
                    <span>{report.sites}</span>
                    <span>{report.period}</span>
                    <span className={styles.createdCell}>
                      <i>{report.initials}</i>
                      {report.created}
                    </span>
                    <span
                      className={`${styles.statusBadge} ${report.status === "Shared" ? styles.statusShared : report.status === "Generated" ? styles.statusGenerated : styles.statusDraft}`}
                    >
                      <i />
                      {report.status}
                    </span>
                    <div className={styles.rowActions}>
                      <button
                        className={styles.pdfButton}
                        type="button"
                        disabled={busy_id === report.id}
                        onClick={() => run_in_background(download_pdf(report))}
                      >
                        <Icon name="download" size={15} />
                        {busy_id === report.id ? (report.status === "Draft" ? "Generating…" : "Preparing…") : "PDF"}
                      </button>
                    </div>
                  </div>
                ))}
                {visibleReports.length === 0 ? (
                  <EmptyBasket
                    title={reports.length === 0 ? "No reports yet" : "No reports match"}
                    copy={reports.length === 0 ? "Reports you build will appear here." : "Try a different filter."}
                  />
                ) : null}
              </section>
              <section className={styles.mobileReportsList} aria-label="Reports history">
                {paging.rows.map((report) => (
                  <article className={styles.mobileReportCard} key={`mobile-${report.id}`}>
                    <span className={styles.mobileReportIcon}>
                      <Icon name="file" size={16} />
                    </span>
                    <span className={styles.mobileReportCopy}>
                      <strong>{report.mobileTitle}</strong>
                      <small>{report.mobileMeta}</small>
                    </span>
                    <span
                      className={`${styles.statusBadge} ${report.status === "Shared" ? styles.statusShared : report.status === "Generated" ? styles.statusGenerated : styles.statusDraft}`}
                    >
                      <i />
                      {report.status}
                    </span>
                  </article>
                ))}
                {visibleReports.length === 0 ? (
                  <EmptyBasket
                    title={reports.length === 0 ? "No reports yet" : "No reports match"}
                    copy={reports.length === 0 ? "Reports you build will appear here." : "Try a different filter."}
                  />
                ) : null}
              </section>
              {visibleReports.length > 0 ? <Pagination state={paging} noun="reports" /> : null}
            </>
          )}
        </div>
      </section>
      <Link className={styles.mobileGenerateButton} href={`${reportsPath}/new`}>
        <Icon name="plus" size={15} />
        Generate report
      </Link>
      <MobileFooter role={role} />
    </main>
  );
}
