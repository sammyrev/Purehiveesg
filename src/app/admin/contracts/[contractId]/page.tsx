"use client";

import { EmptyBasket } from "@/components/EmptyBasket";
import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { MobileFooter } from "@/components/MobileFooter";
import { ApiError, get_private_file_link, upload_private_file } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";
import { useAction, useResource } from "@/store/useResource";
import type { ApiRequirementRow } from "@/components/sites/siteTypes";
import shell from "../../dashboard/page.module.css";
import modalStyles from "../new/requirements/page.module.css";
import styles from "./page.module.css";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "bell"
  | "camera"
  | "calendar"
  | "check"
  | "check-circle"
  | "chevron-down"
  | "chevron-left"
  | "clipboard"
  | "contract"
  | "copy"
  | "download"
  | "edit"
  | "file"
  | "grid"
  | "link"
  | "logout"
  | "message"
  | "more"
  | "plus"
  | "search"
  | "settings"
  | "shield"
  | "sites"
  | "team"
  | "trash"
  | "upload"
  | "x";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  camera: <path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Zm4 5a4 4 0 1 0 8 0 4 4 0 0 0-8 0Z" />,
  calendar: <path d="M5 4h14v16H5V4Zm3-2v4m8-4v4M5 9h14" />,
  check: <path d="m5 12 4 4L19 6" />,
  "check-circle": <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v6h-6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  copy: <path d="M8 8h12v12H8V8Zm-4-4h12v4H8v8H4V4Z" />,
  download: <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" />,
  edit: <path d="m4 17 9-9 4 4-9 9H4v-4Zm8-8 2-2a2.8 2.8 0 0 1 4 4l-2 2" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  link: <path d="m10 13.5 4-4m-7 7-1 1a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0m2-2 1-1a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: (
    <>
      <circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0Z" />,
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  shield: <path d="M12 3 19 6v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3Zm-3 8 2 2 4-4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
  trash: <path d="M4 7h16m-10 4v6m4-6v6M9 7V4h6v3m-9 0 1 14h10l1-14" />,
  upload: <path d="M12 16V4m0 0L8 8m4-4 4 4M5 14v5h14v-5" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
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

type ContractDetail = {
  name: string;
  client: string;
  reference: string;
  period: string;
  frequency: string;
  status: string;
  sites: number;
  coverage: number | null;
  target: number;
  required: number;
  verified: number;
  requirements: number;
  mappedEvidence: number;
  missingEvidence: number;
  due: string;
};

type ApiContractDetail = {
  contract_id: string;
  reference: string;
  name: string;
  status: string;
  client: { client_id: string; name: string } | null;
  start_date: string;
  end_date: string;
  reporting_cadence: string;
  next_report_due: { due_date: string } | null;
  site_count: number;
  requirement_count: number;
  target_percent: number;
  sites: { site_id: string; name: string; status: string }[];
  documents: { document_id: string; title: string; file_id: string }[];
};
type Totals = { required: number; verified: number; pending: number; missing: number; coverage_percent: number | null };
type ApiCoverage = { totals: Totals; by_requirement: Record<string, Totals>; by_site: Record<string, Totals> };
type ApiGap = {
  occurrence_key: string;
  requirement_id: string;
  site_id: string | null;
  due_date: string;
  period_start: string;
  period_end: string;
};
type ApiReport = {
  report_id: string;
  title: string;
  period_start: string;
  period_end: string;
  status: string;
  generated_at: string | null;
};

type Requirement = {
  id: string;
  ref: string;
  name: string;
  category: string;
  frequency: string;
  evidence: string[];
  applies: string;
  target: string;
  coverage: number;
  version: ApiRequirementRow["current"];
};

const pretty = (text: string): string => {
  const spaced = text.replace(/_/g, " ");
  return spaced[0].toUpperCase() + spaced.slice(1);
};
const evidence_label: Record<string, string> = { photo: "Photo", checklist: "Checklist", note: "Log" };
const date_text = (iso: string): string =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const short_date = (iso: string): string =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const month_window = (): { from: string; to: string; label: string } => {
  const today = new Date();
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return {
    from: iso(new Date(today.getFullYear(), today.getMonth(), 1)),
    to: iso(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
    label: today.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
  };
};

const tabs = ["Requirements", "Evidence coverage", "Missing evidence", "Documents", "Reports"];

function StatusBadge({ children, tone = "active" }: { children: ReactNode; tone?: "active" | "neutral" }) {
  return (
    <span className={`${styles.statusBadge} ${tone === "active" ? styles.statusActive : styles.statusNeutral}`}>
      <i />
      {children}
    </span>
  );
}

function MetricCard({
  icon,
  label,
  value,
  detail,
  tone = "brand",
}: {
  icon: IconName;
  label: string;
  value: string;
  detail: string;
  tone?: "brand" | "warning" | "success" | "danger";
}) {
  return (
    <article className={styles.metricCard}>
      <span className={`${styles.metricIcon} ${styles[`metric${tone[0].toUpperCase()}${tone.slice(1)}`]}`}>
        <Icon name={icon} size={18} />
      </span>
      <span className={styles.metricLabel}>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function MobileRequirementCard({ item, onEdit }: { item: Requirement; onEdit: (item: Requirement) => void }) {
  const evidenceIcon = (evidence: string): IconName =>
    evidence === "Photo" ? "activity" : evidence === "Checklist" ? "clipboard" : evidence === "Sign-off" ? "check" : "file";
  const progressTone = item.coverage < 60 ? styles.coverageDanger : item.coverage < 95 ? styles.coverageWarning : styles.coverageSuccess;
  const mobileName = item.name;
  return (
    <article className={styles.mobileRequirementCard}>
      <div className={styles.mobileRequirementHeading}>
        <span className={styles.mobileRequirementRef}>{item.ref}</span>
        <strong>{mobileName}</strong>
        <button className={styles.mobileEditRequirement} type="button" aria-label={`Edit ${mobileName}`} onClick={() => onEdit(item)}>
          <Icon name="edit" size={16} />
        </button>
      </div>
      <div className={styles.mobileRequirementEvidence}>
        <span className={styles.mobileRequirementFrequency}>{item.frequency}</span>
        <span className={styles.mobileRequirementPills}>
          {item.evidence.map((evidence) => (
            <span className={styles.mobileRequirementPill} key={evidence}>
              <Icon name={evidenceIcon(evidence)} size={11} />
              {evidence}
            </span>
          ))}
        </span>
      </div>
      <div className={styles.mobileRequirementProgress}>
        <span className={styles.coverageLine}>
          <i className={progressTone} style={{ width: `${item.coverage}%` }} />
        </span>
        <small>{item.coverage}%</small>
      </div>
    </article>
  );
}

type CoverageSite = { label: string; value: number | null; meta: string; tone: "warning" | "success" };

function CoveragePanel({
  contract,
  requirements,
  sites,
  month,
  mobile = false,
}: {
  contract: ContractDetail;
  requirements: Requirement[];
  sites: CoverageSite[];
  month: string;
  mobile?: boolean;
}) {
  const req_paging = usePagination(requirements, "coverage-requirements");
  const site_paging = usePagination(sites, "coverage-sites");
  const visibleRequirements = req_paging.rows;
  const requirementName = (item: Requirement) => item.name;
  const progressClass = (coverage: number) =>
    coverage < 60 ? styles.coverageDanger : coverage < 80 ? styles.coverageWarning : styles.coverageSuccess;
  const valueClass = (coverage: number) =>
    coverage < 60 ? `${styles.coverageRequirementTopValue} ${styles.coverageDangerText}` : styles.coverageRequirementTopValue;

  return (
    <div className={`${styles.coveragePanel} ${mobile ? styles.mobileCoveragePanel : ""}`}>
      <section
        className={`${styles.coverageSummaryPanel} ${mobile ? styles.mobileCoverageSummaryPanel : ""}`}
        aria-label="Overall evidence coverage"
      >
        <div className={styles.coverageSummaryCopy}>
          <span className={`${styles.coverageOverline} ${styles.coverageOverlineDesktop}`}>OVERALL COVERAGE · {month} TO DATE</span>
          <span className={`${styles.coverageOverline} ${styles.coverageOverlineMobile}`}>OVERALL · {month} TO DATE</span>
          <strong>{contract.coverage === null ? "—" : `${contract.coverage}%`}</strong>
          <p>
            {mobile
              ? `${fmt_count(contract.verified)} of ${fmt_count(contract.required)} required records verified`
              : `Target ${contract.target}% · ${fmt_count(contract.verified)} of ${fmt_count(contract.required)} required records verified`}
          </p>
        </div>
      </section>
      <div className={styles.coverageRequirementSection}>
        <span className={styles.coverageSectionLabel}>BY REQUIREMENT</span>
        <section className={styles.coverageCard}>
          <div className={styles.coverageCardHeader}>
            <div>
              <h2>Coverage by requirement</h2>
              <p>{month} to date</p>
            </div>
          </div>
          {visibleRequirements.length === 0 ? (
            <EmptyBasket compact title="No requirements yet" copy="Add a requirement to see coverage by requirement." />
          ) : null}
          {visibleRequirements.map((item) => (
            <div className={styles.coverageRequirementRow} key={item.ref}>
              <div className={styles.coverageRequirementTop}>
                <strong className={styles.coverageRequirementLabel}>
                  {item.ref} {requirementName(item)}
                </strong>
                <strong className={valueClass(item.coverage)}>{item.coverage}%</strong>
              </div>
              <div className={styles.coverageRequirementProgress}>
                <span className={styles.coverageLine}>
                  <i className={progressClass(item.coverage)} style={{ width: `${item.coverage}%` }} />
                </span>
                <small className={item.coverage < 60 ? styles.coverageDangerText : undefined}>{item.coverage}%</small>
              </div>
            </div>
          ))}
          {requirements.length > 0 ? <Pagination state={req_paging} noun="requirements" /> : null}
        </section>
      </div>
      <section className={styles.coverageCard}>
        <div className={styles.coverageCardHeader}>
          <div>
            <h2>By site</h2>
          </div>
        </div>
        {sites.length === 0 ? <EmptyBasket compact title="No sites on this contract" copy="Link a site to see its coverage." /> : null}
        {site_paging.rows.map((site) => (
          <div className={styles.coverageSiteRow} key={site.label}>
            <div className={styles.coverageSiteLabel}>
              <strong>{site.label}</strong>
              <strong>{site.value === null ? "—" : `${site.value}%`}</strong>
            </div>
            <span className={styles.coverageLine}>
              <i
                className={site.tone === "warning" ? styles.coverageWarning : styles.coverageSuccess}
                style={{ width: `${site.value ?? 0}%` }}
              />
            </span>
            <small>{site.meta}</small>
          </div>
        ))}
        {sites.length > 0 ? <Pagination state={site_paging} noun="sites" /> : null}
        <div className={styles.coverageAssurance}>
          <Icon name="shield" size={18} />
          <p>Every verified record in this view has photo, timestamp, user and supervisor sign-off.</p>
        </div>
      </section>
    </div>
  );
}

type GapRow = { key: string; ref: string; requirement: string; frequency: string; site: string; missing: string; gap: string };

function MissingEvidenceActions({ row, contractId, mobile = false }: { row: GapRow; contractId: string; mobile?: boolean }) {
  return (
    <div className={mobile ? styles.mobileMissingEvidenceActions : styles.missingEvidenceActions}>
      <Link
        className={styles.missingEvidenceAction}
        href={`/admin/contracts/${contractId}/link-evidence?gap=${encodeURIComponent(row.key)}`}
      >
        <Icon name="link" size={14} />
        Link
      </Link>
      <Link className={styles.missingEvidenceAction} href="/admin/contracts/missing-evidence">
        <Icon name="message" size={14} />
        Request
      </Link>
      <Link
        className={mobile ? styles.mobileMissingEvidenceNotRequired : styles.missingEvidenceNotRequired}
        href="/admin/contracts/missing-evidence"
      >
        {mobile ? "N/A…" : "Not required…"}
      </Link>
    </div>
  );
}

function MissingEvidencePanel({
  contractId,
  rows,
  due,
  mobile = false,
}: {
  contractId: string;
  rows: GapRow[];
  due: string;
  mobile?: boolean;
}) {
  const paging = usePagination(rows, contractId);
  if (mobile) {
    return (
      <section className={styles.mobileMissingEvidencePanel} aria-label="Missing evidence requirements">
        {rows.length === 0 ? <EmptyBasket compact title="Nothing is missing" copy="Every required record is in." /> : null}
        {paging.rows.map((row) => (
          <article className={styles.mobileMissingEvidenceCard} key={row.key}>
            <strong>{row.requirement}</strong>
            <small>
              {row.site} · {row.missing}
            </small>
            <MissingEvidenceActions row={row} contractId={contractId} mobile />
          </article>
        ))}
        {rows.length > 0 ? <Pagination state={paging} noun="gaps" /> : null}
      </section>
    );
  }

  return (
    <div className={styles.missingEvidencePanel}>
      <div className={styles.missingEvidenceWarning}>
        <Icon name="alert" size={17} />
        <div>
          <strong>
            {fmt_count(rows.length)} gap{rows.length === 1 ? "" : "s"} on this contract{due ? ` · report due ${due}` : ""}
          </strong>
          <p>Gaps left open appear in the client report as “Not evidenced”, with your explanation if you add one.</p>
        </div>
      </div>
      <section className={styles.missingEvidenceTable} aria-label="Missing evidence requirements">
        <div className={styles.missingEvidenceTableHeader}>
          <span>Requirement</span>
          <span>Site</span>
          <span>Missing for</span>
          <span>Gap</span>
          <span aria-hidden="true" />
        </div>
        {rows.length === 0 ? <EmptyBasket compact title="Nothing is missing" copy="Every required record is in." /> : null}
        {paging.rows.map((row) => (
          <div className={styles.missingEvidenceTableRow} key={row.key}>
            <div className={styles.missingEvidenceRequirement}>
              <strong>{row.requirement}</strong>
              <small>
                Ref {row.ref} · {row.frequency}
              </small>
            </div>
            <span>{row.site}</span>
            <span className={styles.missingEvidenceDate}>{row.missing}</span>
            <span>{row.gap}</span>
            <MissingEvidenceActions row={row} contractId={contractId} />
          </div>
        ))}
        {rows.length > 0 ? <Pagination state={paging} noun="gaps" /> : null}
      </section>
    </div>
  );
}

type DocRow = { id: string; file_id: string; title: string; meta: string; uploadedBy: string; initials: string; date: string };

function DocumentsPanel({
  documents,
  onUpload,
  onDownload,
  uploading,
  mobile = false,
}: {
  documents: DocRow[];
  onUpload: () => void;
  onDownload: (file_id: string) => void;
  uploading: boolean;
  mobile?: boolean;
}) {
  const paging = usePagination(documents, "documents");
  if (mobile) {
    return (
      <section className={styles.mobileDocumentsPanel} aria-label="Contract documents">
        {documents.length === 0 ? (
          <EmptyBasket compact title="No documents yet" copy="Upload the signed contract and any schedules." />
        ) : null}
        {paging.rows.map((document) => (
          <article className={styles.mobileDocumentCard} key={document.id}>
            <Icon name="file" size={16} />
            <span className={styles.mobileDocumentCopy}>
              <strong>{document.title}</strong>
              <small>
                {document.meta} · {document.date}
              </small>
            </span>
            <button
              className={styles.mobileDocumentDownload}
              type="button"
              aria-label={`Download ${document.title}`}
              onClick={() => onDownload(document.file_id)}
            >
              <Icon name="download" size={15} />
            </button>
          </article>
        ))}
        {documents.length > 0 ? <Pagination state={paging} noun="documents" /> : null}
        <button className={styles.mobileUploadDocument} type="button" disabled={uploading} onClick={onUpload}>
          <Icon name="upload" size={14} />
          {uploading ? "Uploading…" : "Upload document"}
        </button>
      </section>
    );
  }

  return (
    <section className={styles.documentsPanel} aria-label="Contract documents">
      <div className={styles.documentsHeader}>
        <div>
          <h2>Documents</h2>
          <p>Keep with the contract for audits and client queries.</p>
        </div>
        <button className={styles.documentsUploadButton} type="button" disabled={uploading} onClick={onUpload}>
          <Icon name="upload" size={15} />
          {uploading ? "Uploading…" : "Upload document"}
        </button>
      </div>
      <div className={styles.documentsTable}>
        <div className={styles.documentsTableHeader}>
          <span>File</span>
          <span>Uploaded by</span>
          <span>Date</span>
          <span aria-hidden="true" />
        </div>
        {documents.length === 0 ? (
          <EmptyBasket compact title="No documents yet" copy="Upload the signed contract and any schedules." />
        ) : null}
        {paging.rows.map((document) => (
          <div className={styles.documentsTableRow} key={document.id}>
            <div className={styles.documentFileCell}>
              <Icon name="file" size={16} />
              <span>
                <strong>{document.title}</strong>
                <small>{document.meta}</small>
              </span>
            </div>
            <span className={styles.documentUploader}>
              <i>{document.initials}</i>
              {document.uploadedBy}
            </span>
            <span>{document.date}</span>
            <button className={styles.documentDownload} type="button" onClick={() => onDownload(document.file_id)}>
              <Icon name="download" size={14} />
              Download
            </button>
          </div>
        ))}
      </div>
      {documents.length > 0 ? <Pagination state={paging} noun="documents" /> : null}
    </section>
  );
}

type ReportRow = { id: string; title: string; mobileTitle: string; meta: string; mobileMeta: string; created: string; status: string };

function ReportStatus({ label }: { label: string }) {
  return (
    <span className={styles.reportStatus}>
      <i />
      {label}
    </span>
  );
}

function ReportsPanel({
  reports,
  summary,
  onDownload,
  mobile = false,
}: {
  reports: ReportRow[];
  summary: { due: string; coverage: string; gaps: number };
  onDownload: (id: string) => void;
  mobile?: boolean;
}) {
  const paging = usePagination(reports, "reports");
  if (mobile) {
    return (
      <section className={styles.mobileReportsPanel} aria-label="Contract reports">
        <div className={styles.mobileReportsSummary}>
          <div>
            <span className={styles.mobileReportsSummaryTitle}>{summary.due ? `Next report due ${summary.due}` : "No report due"}</span>
            <small>
              {summary.coverage} evidenced · {fmt_count(summary.gaps)} gaps
            </small>
          </div>
          <Link className={styles.mobileBuildReportButton} href="/admin/reports/new">
            <Icon name="file" size={14} />
            Build report
          </Link>
        </div>
        <div className={styles.mobileReportsList}>
          {reports.length === 0 ? <EmptyBasket compact title="No reports yet" copy="Build a report to share with the client." /> : null}
          {paging.rows.map((report) => (
            <article className={styles.mobileReportCard} key={report.id}>
              <Icon name="file" size={16} />
              <span>
                <strong>{report.mobileTitle}</strong>
                <small>{report.mobileMeta}</small>
              </span>
              <ReportStatus label={report.status} />
            </article>
          ))}
        </div>
        {reports.length > 0 ? <Pagination state={paging} noun="reports" /> : null}
      </section>
    );
  }

  return (
    <section className={styles.reportsPanel} aria-label="Contract reports">
      <div className={styles.reportsSummary}>
        <div className={styles.reportsSummaryCopy}>
          <Icon name="calendar" size={15} />
          <span>
            <strong>{summary.due ? `Next report due ${summary.due}` : "No report due"}</strong>
            <small>
              {summary.coverage} evidenced so far · {fmt_count(summary.gaps)} gaps to fix
            </small>
          </span>
        </div>
        <Link className={styles.reportsBuildButton} href="/admin/reports/new">
          <Icon name="file" size={14} />
          Build report
        </Link>
      </div>
      <div className={styles.reportsTable}>
        <div className={styles.reportsTableHeader}>
          <span>Report</span>
          <span>Status</span>
          <span>Created</span>
          <span aria-hidden="true" />
        </div>
        {reports.length === 0 ? <EmptyBasket compact title="No reports yet" copy="Build a report to share with the client." /> : null}
        {paging.rows.map((report) => (
          <div className={styles.reportsTableRow} key={report.id}>
            <div className={styles.reportFileCell}>
              <Icon name="file" size={16} />
              <span>
                <strong>{report.title}</strong>
                <small>{report.meta}</small>
              </span>
            </div>
            <ReportStatus label={report.status} />
            <span>{report.created}</span>
            <button
              className={styles.reportPdfButton}
              type="button"
              disabled={report.status !== "Generated"}
              onClick={() => onDownload(report.id)}
            >
              <Icon name="download" size={14} />
              PDF
            </button>
          </div>
        ))}
      </div>
      {reports.length > 0 ? <Pagination state={paging} noun="reports" /> : null}
    </section>
  );
}

type RequirementBody = Record<string, unknown>;
type AddRequirementModalProps = {
  mode?: "add" | "edit";
  initialRequirement?: Requirement;
  sites: { site_id: string; name: string }[];
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSave: (body: RequirementBody) => void;
  onArchive?: () => void;
};

const category_values: Record<string, string> = {
  Cleaning: "cleaning",
  Consumables: "consumables",
  Waste: "waste",
  "Health & safety": "health_safety",
  Reporting: "reporting",
  Other: "other",
};
const frequency_values: Record<string, string> = {
  Daily: "daily",
  Weekly: "weekly",
  Monthly: "monthly",
  "Per visit": "per_visit",
  "Per issue": "per_issue",
};
const evidence_values: Record<string, string> = { Photo: "photo", Checklist: "checklist", Note: "note" };
const day_numbers: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function AddRequirementModal({
  mode = "add",
  initialRequirement,
  sites,
  busy,
  error,
  onClose,
  onSave,
  onArchive,
}: AddRequirementModalProps) {
  const seed: Requirement = initialRequirement ?? {
    id: "",
    ref: "",
    name: "",
    category: "Cleaning",
    frequency: "Daily",
    evidence: ["Photo"],
    applies: "All sites",
    target: "100%",
    coverage: 0,
    version: null,
  };
  const isEdit = mode === "edit";
  const [requirement, setRequirement] = useState(seed.name);
  const [contractRef, setContractRef] = useState(seed.ref);
  const [category, setCategory] = useState(seed.category);
  const all_sites_label = `All sites on this contract (${fmt_count(sites.length)})`;
  const only_site =
    seed.version?.applicable_site_ids?.length === 1
      ? sites.find((site) => site.site_id === seed.version?.applicable_site_ids?.[0])?.name
      : undefined;
  const [appliesTo, setAppliesTo] = useState(only_site ?? all_sites_label);
  const [frequency, setFrequency] = useState(seed.frequency);
  const [days, setDays] = useState(() =>
    seed.version?.weekdays?.length
      ? Object.keys(day_numbers).filter((day) => seed.version?.weekdays?.includes(day_numbers[day]))
      : ["Mon", "Tue", "Wed", "Thu", "Fri"],
  );
  const [evidence, setEvidence] = useState(seed.evidence.map((item) => (item === "Log" ? "Note" : item)));
  const [target, setTarget] = useState(seed.version ? `${seed.version.target_percent}%` : "100%");
  const [reportedToClient, setReportedToClient] = useState("Yes — include in client reports");
  const [openSelect, setOpenSelect] = useState<"category" | "appliesTo" | "reportedToClient" | null>(null);
  const categoryRef = useRef<HTMLDivElement | null>(null);
  const appliesToRef = useRef<HTMLDivElement | null>(null);
  const reportedToClientRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const handlePointerDown = (event: PointerEvent) => {
      const ref = openSelect === "category" ? categoryRef : openSelect === "appliesTo" ? appliesToRef : reportedToClientRef;
      if (event.target instanceof Node && ref.current?.contains(event.target)) return;
      setOpenSelect(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    if (openSelect) document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [onClose, openSelect]);

  const selectOptions = {
    category: Object.keys(category_values),
    appliesTo: [all_sites_label, ...sites.map((site) => site.name)],
    reportedToClient: ["Yes — include in client reports", "No — keep internal"],
  };
  /** Turns the form into the API's requirement body. */
  const submit = () => {
    const chosen_site = sites.find((site) => site.name === appliesTo);
    const percent = parseInt(target, 10);
    onSave({
      ...(contractRef.trim() ? { reference: contractRef.trim() } : {}),
      wording: requirement.trim(),
      category: category_values[category] ?? "other",
      cadence: frequency_values[frequency] ?? "daily",
      weekdays: days.map((day) => day_numbers[day]),
      proof_types: evidence.map((item) => evidence_values[item]).filter(Boolean),
      min_photos: evidence.includes("Photo") ? 1 : 0,
      applicable_site_ids: chosen_site ? [chosen_site.site_id] : [],
      target_percent: Number.isNaN(percent) ? 100 : Math.min(100, Math.max(1, percent)),
      client_report_visible: reportedToClient.startsWith("Yes"),
    });
  };
  const toggleDay = (day: string) =>
    setDays((current) => (current.includes(day) ? current.filter((item) => item !== day) : [...current, day]));
  const toggleEvidence = (item: string) =>
    setEvidence((current) => (current.includes(item) ? current.filter((value) => value !== item) : [...current, item]));
  const renderSelect = (
    kind: "category" | "appliesTo" | "reportedToClient",
    label: string,
    value: string,
    setValue: (next: string) => void,
    ref: RefObject<HTMLDivElement | null>,
  ) => (
    <div className={modalStyles.modalFieldGroup}>
      <span>{label}</span>
      <div className={modalStyles.modalSelectWrap} ref={ref}>
        <button
          className={modalStyles.modalFieldButton}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={openSelect === kind}
          onClick={() => setOpenSelect((current) => (current === kind ? null : kind))}
        >
          <span>{value}</span>
          <Icon name="chevron-down" size={18} />
        </button>
        {openSelect === kind ? (
          <div className={modalStyles.modalDropdown} role="listbox">
            {selectOptions[kind].map((option) => (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={option === value}
                onClick={() => {
                  setValue(option);
                  setOpenSelect(null);
                }}
              >
                {option}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
  const evidenceOptions: { label: string; copy: string; icon: IconName }[] = [
    { label: "Photo", copy: "At least 1 per visit", icon: "camera" },
    { label: "Checklist", copy: "Inspection items", icon: "clipboard" },
    { label: "Note", copy: "A written note", icon: "file" },
  ];

  return (
    <div className={modalStyles.modalScrim} role="presentation" onClick={onClose}>
      <section
        className={modalStyles.addModal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contract-requirement-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className={modalStyles.modalHeader}>
          <div>
            <h2 id="contract-requirement-modal-title">{isEdit ? `Edit requirement · ${seed.ref}` : "Add requirement"}</h2>
            <p>
              {isEdit
                ? "Changes apply from today. Evidence already mapped stays linked, and the change is logged in the audit history."
                : "Copy the obligation from the contract, then choose what evidence proves it."}
            </p>
          </div>
          <button
            className={modalStyles.modalClose}
            type="button"
            aria-label={`Close ${isEdit ? "edit" : "add"} requirement`}
            onClick={onClose}
          >
            <span className={modalStyles.desktopModalCloseIcon}>
              <Icon name="x" size={18} />
            </span>
            <span className={modalStyles.mobileModalBackIcon}>
              <Icon name="chevron-left" size={18} />
            </span>
          </button>
        </header>
        <div className={modalStyles.modalBody}>
          <div className={modalStyles.modalRow}>
            <label className={modalStyles.modalFieldGroup}>
              <span>Requirement</span>
              <input className={modalStyles.modalField} value={requirement} onChange={(event) => setRequirement(event.target.value)} />
            </label>
            <label className={`${modalStyles.modalFieldGroup} ${modalStyles.modalOptionalRef}`}>
              <span>Contract ref (optional)</span>
              <input className={modalStyles.modalField} value={contractRef} onChange={(event) => setContractRef(event.target.value)} />
            </label>
          </div>
          <div className={modalStyles.modalRow}>
            {renderSelect("category", "Category", category, setCategory, categoryRef)}
            {renderSelect("appliesTo", "Applies to", appliesTo, setAppliesTo, appliesToRef)}
          </div>
          <div className={modalStyles.modalGroup}>
            <span className={modalStyles.modalLabel}>Frequency</span>
            <div className={modalStyles.chipRow}>
              {Object.keys(frequency_values).map((option) => (
                <button
                  className={`${modalStyles.choiceChip} ${frequency === option ? modalStyles.choiceChipActive : ""}`}
                  type="button"
                  key={option}
                  onClick={() => setFrequency(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className={modalStyles.modalGroup}>
            <span className={modalStyles.modalLabel}>Required on</span>
            <div className={modalStyles.dayRow}>
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <button
                  className={`${modalStyles.dayButton} ${days.includes(day) ? modalStyles.dayActive : ""}`}
                  type="button"
                  key={day}
                  onClick={() => toggleDay(day)}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>
          <div className={modalStyles.modalGroup}>
            <span className={modalStyles.modalLabel}>Evidence that proves it</span>
            <div className={modalStyles.evidenceGrid}>
              {evidenceOptions.map((item) => {
                const selected = evidence.includes(item.label);
                return (
                  <button
                    className={`${modalStyles.evidenceOption} ${selected ? modalStyles.evidenceOptionSelected : ""}`}
                    type="button"
                    key={item.label}
                    onClick={() => toggleEvidence(item.label)}
                  >
                    <span className={`${modalStyles.checkbox} ${selected ? modalStyles.checkboxSelected : ""}`}>
                      {selected ? <Icon name="check" size={14} /> : null}
                    </span>
                    <Icon name={item.icon} size={18} />
                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.copy}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className={`${modalStyles.modalRow} ${modalStyles.modalTargetRow}`}>
            <label className={modalStyles.modalFieldGroup}>
              <span>Target / KPI</span>
              <input className={modalStyles.modalField} value={target} onChange={(event) => setTarget(event.target.value)} />
            </label>
            {renderSelect("reportedToClient", "Reported to client", reportedToClient, setReportedToClient, reportedToClientRef)}
          </div>
        </div>
        <footer className={`${modalStyles.modalFooter} ${isEdit ? modalStyles.modalFooterEdit : ""}`}>
          {isEdit ? (
            <button className={modalStyles.modalArchive} type="button" onClick={onArchive}>
              <Icon name="x" size={16} />
              Archive requirement
            </button>
          ) : (
            <span>Saved to the contract&apos;s requirement library</span>
          )}
          <div>
            <button className={modalStyles.modalCancel} type="button" onClick={onClose}>
              Cancel
            </button>
            {error ? (
              <span role="alert" style={{ color: "#b42318", marginRight: 12, fontSize: 13 }}>
                {error}
              </span>
            ) : null}
            <button
              className={modalStyles.modalSave}
              type="button"
              disabled={busy || !requirement.trim() || evidence.length === 0}
              onClick={submit}
            >
              {busy ? "Saving…" : isEdit ? "Save changes" : "Add requirement"}
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

export default function ContractDetailPage() {
  return (
    <Suspense fallback={null}>
      <ContractDetail />
    </Suspense>
  );
}

function ContractDetail() {
  const params = useParams<{ contractId?: string }>();
  const contractId = params?.contractId ?? "";
  const token = useAppSelector((state) => state.auth.token);
  const act = useAction();
  const [window_dates] = useState(month_window);
  const detail = useResource<{ contract: ApiContractDetail }>(`contract:${contractId}`, contractId ? `/api/contracts/${contractId}` : null);
  const requirement_list = useResource<{ requirements: ApiRequirementRow[] }>(
    `contract:${contractId}:requirements`,
    contractId ? `/api/contracts/${contractId}/requirements` : null,
  );
  const coverage_data = useResource<ApiCoverage>(
    `contract:${contractId}:coverage`,
    contractId ? `/api/contracts/${contractId}/coverage?from=${window_dates.from}&to=${window_dates.to}&include_cells=false` : null,
  );
  const gap_data = useResource<{ gaps: ApiGap[] }>(
    `gaps:${contractId}`,
    contractId ? `/api/contracts/${contractId}/gaps?from=${window_dates.from}&to=${window_dates.to}&page_size=50` : null,
  );
  const report_data = useResource<{ reports: ApiReport[] }>(
    `reports:contract:${contractId}`,
    contractId ? `/api/reports?contract_id=${contractId}&page_size=50` : null,
  );
  const loading = detail.loading && !detail.data;
  const api = detail.data?.contract ?? null;
  const totals = coverage_data.data?.totals;
  const gaps = gap_data.data?.gaps ?? [];
  const requirement_rows = requirement_list.data?.requirements ?? [];
  const site_names = new Map((api?.sites ?? []).map((site) => [site.site_id, site.name]));
  const contract: ContractDetail = {
    name: api?.name ?? "",
    client: api?.client?.name ?? "—",
    reference: api?.reference ?? "",
    period: api ? `${date_text(api.start_date)} – ${date_text(api.end_date)}` : "",
    frequency: api ? `${pretty(api.reporting_cadence)} reports` : "",
    status: api?.status ?? "",
    sites: api?.site_count ?? 0,
    coverage: totals?.coverage_percent ?? null,
    target: api?.target_percent ?? 95,
    required: totals?.required ?? 0,
    verified: totals?.verified ?? 0,
    requirements: api?.requirement_count ?? 0,
    mappedEvidence: totals?.verified ?? 0,
    missingEvidence: gaps.length,
    due: api?.next_report_due ? short_date(api.next_report_due.due_date) : "",
  };
  const requirements: Requirement[] = requirement_rows
    .filter((row) => row.current)
    .map((row) => {
      const current = row.current!;
      const t = coverage_data.data?.by_requirement?.[row.requirement_id];
      const sites_text = current.applicable_site_ids?.length
        ? current.applicable_site_ids.length === 1
          ? (site_names.get(current.applicable_site_ids[0]) ?? "1 site")
          : `${current.applicable_site_ids.length} sites`
        : `${api?.site_count ?? 0} sites`;
      return {
        id: row.requirement_id,
        ref: row.reference,
        name: current.wording,
        category: current.category ? pretty(current.category) : "",
        frequency: pretty(current.cadence),
        evidence: current.proof_types.map((type) => evidence_label[type] ?? pretty(type)),
        applies: sites_text,
        target: `${current.target_percent}%`,
        coverage: t?.coverage_percent ?? 100,
        version: current,
      };
    });
  const lib_paging = usePagination(requirements, contractId);
  const coverage_sites: CoverageSite[] = (api?.sites ?? []).map((site) => {
    const t = coverage_data.data?.by_site?.[site.site_id];
    const value = t?.coverage_percent ?? null;
    return {
      label: site.name,
      value,
      meta: `${fmt_count(t?.missing ?? 0)} gap${t?.missing === 1 ? "" : "s"} · ${value !== null && value < contract.target ? "below target" : "on target"}`,
      tone: value !== null && value < contract.target ? "warning" : "success",
    };
  });
  const requirement_names = new Map(requirement_rows.map((row) => [row.requirement_id, row]));
  const gap_rows: GapRow[] = gaps.map((gap) => {
    const requirement = requirement_names.get(gap.requirement_id);
    return {
      key: gap.occurrence_key,
      ref: requirement?.reference ?? "",
      requirement: requirement?.current?.wording ?? "",
      frequency: requirement?.current ? pretty(requirement.current.cadence) : "",
      site: gap.site_id ? (site_names.get(gap.site_id) ?? "") : "All sites",
      missing: short_date(gap.due_date),
      gap: "1 missed",
    };
  });
  const documents: DocRow[] = (api?.documents ?? []).map((doc) => ({
    id: doc.document_id,
    file_id: doc.file_id,
    title: doc.title,
    meta: "Private document",
    uploadedBy: "—",
    initials: "",
    date: "—",
  }));
  const reports: ReportRow[] = (report_data.data?.reports ?? []).map((report) => ({
    id: report.report_id,
    title: report.title,
    mobileTitle: report.title,
    meta: `${report.period_start} to ${report.period_end}`,
    mobileMeta: report.status === "generated" ? "Generated" : "Draft",
    created: report.generated_at ? short_date(report.generated_at.slice(0, 10)) : "Draft",
    status: report.status === "generated" ? "Generated" : "Draft",
  }));
  // Coming back from the Link evidence screen lands on the Missing evidence tab.
  const [activeTab, setActiveTab] = useState(useSearchParams().get("tab") === "missing-evidence" ? tabs[2] : tabs[0]);
  const [addRequirementOpen, setAddRequirementOpen] = useState(false);
  const [openAction, setOpenAction] = useState<string | null>(null);
  const [editRequirement, setEditRequirement] = useState<Requirement | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const templates = useResource<{ templates: { key: string; requirement_count: number }[] }>(
    "contract:templates",
    templatesOpen ? "/api/contracts/templates" : null,
  );
  const actionRef = useRef<HTMLSpanElement | null>(null);
  const file_input = useRef<HTMLInputElement | null>(null);
  const coverageTabActive = activeTab === tabs[1];
  const missingEvidenceTabActive = activeTab === tabs[2];
  const documentsTabActive = activeTab === tabs[3];
  const reportsTabActive = activeTab === tabs[4];
  const secondaryTabActive = coverageTabActive || missingEvidenceTabActive || documentsTabActive || reportsTabActive;
  const coverage_text = contract.coverage === null ? "—" : `${contract.coverage}%`;
  const report_summary = { due: contract.due, coverage: coverage_text, gaps: gaps.length };
  const daily_count = requirements.filter((item) => item.frequency === "Daily").length;
  const refresh = ["contract", "requirement", "gaps", "dashboard"];

  /** Adds a requirement, or saves a new version of the one being edited. */
  const save_requirement = async (body: RequirementBody) => {
    setSaving(true);
    setSaveError(null);
    try {
      if (editRequirement) await act({ method: "PATCH", path: `/api/requirements/${editRequirement.id}`, body, invalidate: refresh });
      else await act({ method: "POST", path: `/api/contracts/${contractId}/requirements`, body, invalidate: refresh });
      setAddRequirementOpen(false);
      setEditRequirement(null);
    } catch (error) {
      setSaveError(error instanceof ApiError ? (error.field_errors[0]?.message ?? error.message) : "We couldn't save the requirement.");
    } finally {
      setSaving(false);
    }
  };
  /** Archives the requirement being edited (its history stays). */
  const archive_requirement = async (id: string) => {
    try {
      await act({ method: "DELETE", path: `/api/requirements/${id}`, invalidate: refresh });
      setEditRequirement(null);
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "We couldn't archive the requirement.");
    }
  };
  /** Imports a starter set of requirements. */
  const import_template = async (template: string) => {
    setTemplatesOpen(false);
    try {
      await act({ method: "POST", path: `/api/contracts/${contractId}/requirements/import`, body: { template }, invalidate: refresh });
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "We couldn't import the template.");
    }
  };
  /** Uploads the chosen file privately, then attaches it to the contract. */
  const upload_document = async (file: File) => {
    setUploading(true);
    try {
      const file_url = await upload_private_file(file, "contract_document", token);
      await act({
        method: "POST",
        path: `/api/contracts/${contractId}/documents`,
        body: { file_url, title: file.name },
        invalidate: ["contract"],
      });
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "We couldn't upload the document.");
    } finally {
      setUploading(false);
    }
  };
  /** Opens a private file through a short-lived link. */
  const open_document = async (file_id: string) => {
    const url = await get_private_file_link(file_id, token);
    window.open(url, "_blank", "noopener");
  };
  /** Saves a generated report's PDF. */
  const download_report = (id: string) =>
    run_in_background(
      import("@/lib/api").then(({ download_file }) => download_file(`/api/reports/${id}/download?format=pdf`, token, "report.pdf")),
    );

  useEffect(() => {
    if (!openAction) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && actionRef.current?.contains(event.target)) return;
      setOpenAction(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openAction]);

  return (
    <main className={shell.page}>
      <AdminSidebar />
      <section className={shell.main}>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>Contracts / {contract.name}</p>
          <GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {loading ? (
            <p role="status" style={{ padding: 24 }}>
              Loading contract…
            </p>
          ) : (
            <>
              <input
                ref={file_input}
                type="file"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) run_in_background(upload_document(file));
                }}
              />
              <div className={`${styles.desktopContractView} ${secondaryTabActive ? styles.desktopSecondaryTabActive : ""}`}>
                <div className={styles.contractHeader}>
                  <div className={styles.contractHeaderMain}>
                    <Link className={styles.backButton} href="/admin/contracts" aria-label="Back to contracts">
                      <Icon name="chevron-left" size={20} />
                    </Link>
                    <span className={styles.contractIcon}>
                      <Icon name="contract" size={24} />
                    </span>
                    <div className={styles.contractHeaderCopy}>
                      <div className={styles.titleRow}>
                        <h1>{contract.name}</h1>
                        <StatusBadge tone={contract.status === "active" ? "active" : "neutral"}>
                          {pretty(contract.status || "draft")}
                        </StatusBadge>
                      </div>
                      <p>
                        {contract.client} · {contract.reference} · {contract.period} · {contract.frequency}
                      </p>
                    </div>
                  </div>
                  <div className={styles.headerActions}>
                    <Link className={styles.outlineButton} href={`/admin/contracts/new?edit=${contractId}`}>
                      Edit contract
                    </Link>
                    <Link className={styles.primaryButton} href="/admin/reports/new">
                      <Icon name="file" size={17} />
                      Build report
                    </Link>
                  </div>
                </div>

                <nav className={styles.tabs} aria-label="Contract sections">
                  {tabs.map((tab) => (
                    <button
                      className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ""}`}
                      key={tab}
                      type="button"
                      aria-current={activeTab === tab ? "page" : undefined}
                      onClick={() => setActiveTab(tab)}
                    >
                      {tab === tabs[0]
                        ? `Requirements (${fmt_count(contract.requirements)})`
                        : tab === tabs[2]
                          ? `Missing evidence (${fmt_count(gaps.length)})`
                          : tab}
                    </button>
                  ))}
                </nav>
                {coverageTabActive ? (
                  <CoveragePanel contract={contract} requirements={requirements} sites={coverage_sites} month={window_dates.label} />
                ) : null}
                {missingEvidenceTabActive ? <MissingEvidencePanel contractId={contractId} rows={gap_rows} due={contract.due} /> : null}
                {documentsTabActive ? (
                  <DocumentsPanel
                    documents={documents}
                    uploading={uploading}
                    onUpload={() => file_input.current?.click()}
                    onDownload={(id) => run_in_background(open_document(id))}
                  />
                ) : null}
                {reportsTabActive ? <ReportsPanel reports={reports} summary={report_summary} onDownload={download_report} /> : null}

                <div className={styles.metrics}>
                  <MetricCard
                    icon="activity"
                    label="Coverage this month"
                    value={coverage_text}
                    detail={`Target ${contract.target}%`}
                    tone="brand"
                  />
                  <MetricCard
                    icon="clipboard"
                    label="Requirements"
                    value={fmt_count(contract.requirements)}
                    detail={`${fmt_count(daily_count)} daily · ${requirements.length - daily_count} other`}
                    tone="brand"
                  />
                  <MetricCard
                    icon="link"
                    label="Verified evidence"
                    value={fmt_count(contract.mappedEvidence)}
                    detail="This month"
                    tone="brand"
                  />
                  <MetricCard
                    icon="alert"
                    label="Missing evidence"
                    value={fmt_count(contract.missingEvidence)}
                    detail={contract.due ? `Fix before the ${contract.due} report` : "Open gaps"}
                    tone="danger"
                  />
                </div>

                <section className={styles.requirementsSection} aria-labelledby="requirement-library-title">
                  <div className={styles.requirementsToolbar}>
                    <div>
                      <h2 id="requirement-library-title">Requirement library</h2>
                      <p>What this contract asks you to prove, and the evidence that proves it.</p>
                    </div>
                    <div className={styles.toolbarActions}>
                      <span style={{ position: "relative" }}>
                        <button className={styles.outlineButton} type="button" onClick={() => setTemplatesOpen((open) => !open)}>
                          Import from template
                        </button>
                        {templatesOpen ? (
                          <div className={styles.actionMenu} role="menu" style={{ right: 0, left: "auto" }}>
                            {(templates.data?.templates ?? []).map((item) => (
                              <button key={item.key} type="button" onClick={() => run_in_background(import_template(item.key))}>
                                {pretty(item.key)} · {item.requirement_count}
                              </button>
                            ))}
                            {!templates.data ? (
                              <button type="button" disabled>
                                Loading…
                              </button>
                            ) : null}
                          </div>
                        ) : null}
                      </span>
                      <button className={styles.primaryButton} type="button" onClick={() => setAddRequirementOpen(true)}>
                        <Icon name="plus" size={17} />
                        Add requirement
                      </button>
                    </div>
                  </div>
                  <div className={styles.table}>
                    <div className={`${styles.tableRow} ${styles.tableHeader}`}>
                      <span>REF</span>
                      <span>Requirement</span>
                      <span>Frequency</span>
                      <span>Evidence required</span>
                      <span>Applies to</span>
                      <span>Target</span>
                      <span>This month</span>
                      <span aria-hidden="true" />
                    </div>
                    {requirements.length === 0 ? (
                      <EmptyBasket compact title="No requirements yet" copy="Add a requirement or import a template." />
                    ) : null}
                    {lib_paging.rows.map((item) => (
                      <div className={styles.tableRow} key={item.id}>
                        <span className={styles.refCell}>{item.ref}</span>
                        <span className={styles.requirementCell}>
                          <strong>{item.name}</strong>
                          <small>{item.category}</small>
                        </span>
                        <span>{item.frequency}</span>
                        <span className={styles.evidenceCell}>
                          {item.evidence.map((evidence) => (
                            <span key={evidence}>
                              <Icon
                                name={
                                  evidence === "Photo"
                                    ? "activity"
                                    : evidence === "Checklist"
                                      ? "clipboard"
                                      : evidence === "Sign-off"
                                        ? "check"
                                        : evidence === "Document"
                                          ? "file"
                                          : "file"
                                }
                                size={12}
                              />
                              {evidence}
                            </span>
                          ))}
                        </span>
                        <span>{item.applies}</span>
                        <span>{item.target}</span>
                        <span className={styles.coverageCell}>
                          <span className={styles.coverageLine}>
                            <i
                              className={
                                item.coverage < 60
                                  ? styles.coverageDanger
                                  : item.coverage < 95
                                    ? styles.coverageWarning
                                    : styles.coverageSuccess
                              }
                              style={{ width: `${item.coverage}%` }}
                            />
                          </span>
                          <small>{item.coverage}%</small>
                        </span>
                        <span className={styles.rowAction} ref={openAction === item.id ? actionRef : undefined}>
                          <button
                            className={styles.moreButton}
                            type="button"
                            aria-label={`More actions for ${item.name}`}
                            aria-expanded={openAction === item.id}
                            onClick={() => setOpenAction((current) => (current === item.id ? null : item.id))}
                          >
                            <Icon name="more" size={18} />
                          </button>
                          {openAction === item.id ? (
                            <div className={styles.actionMenu} role="menu">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditRequirement(item);
                                  setOpenAction(null);
                                }}
                              >
                                <Icon name="edit" size={14} />
                                Edit requirement
                              </button>
                              <button
                                className={styles.destructive}
                                type="button"
                                onClick={() => {
                                  setOpenAction(null);
                                  run_in_background(archive_requirement(item.id));
                                }}
                              >
                                <Icon name="trash" size={14} />
                                Archive
                              </button>
                            </div>
                          ) : null}
                        </span>
                      </div>
                    ))}
                    {requirements.length > 0 ? <Pagination state={lib_paging} noun="requirements" /> : null}
                  </div>
                </section>
              </div>
              <div
                className={`${styles.mobileContractView} ${coverageTabActive ? styles.mobileCoverageActiveView : ""} ${missingEvidenceTabActive ? styles.mobileMissingEvidenceActiveView : ""}`}
              >
                <header className={styles.mobileContractTopbar}>
                  <Link className={styles.mobileBackButton} href="/admin/contracts" aria-label="Back to contracts">
                    <Icon name="chevron-left" size={18} />
                  </Link>
                  <h1>{contract.name}</h1>
                  <button className={styles.mobileMoreButton} type="button" aria-label="More contract options">
                    <Icon name="more" size={18} />
                  </button>
                </header>
                {!coverageTabActive ? (
                  <div className={styles.mobileContractMeta}>
                    <span className={styles.mobileActiveBadge}>
                      <i />
                      {pretty(contract.status || "draft")}
                    </span>
                    <span>· {contract.frequency}</span>
                    <small>
                      {contract.client} · {contract.reference}
                    </small>
                  </div>
                ) : null}
                <nav className={styles.mobileContractTabs} aria-label="Contract sections">
                  <button
                    className={activeTab === tabs[0] ? styles.mobileContractTabActive : ""}
                    type="button"
                    onClick={() => setActiveTab(tabs[0])}
                  >
                    Reqs {fmt_count(contract.requirements)}
                  </button>
                  <button
                    className={activeTab === tabs[1] ? styles.mobileContractTabActive : ""}
                    type="button"
                    onClick={() => setActiveTab(tabs[1])}
                  >
                    Coverage
                  </button>
                  <button
                    className={activeTab === tabs[2] ? styles.mobileContractTabActive : ""}
                    type="button"
                    onClick={() => setActiveTab(tabs[2])}
                  >
                    Gaps {fmt_count(contract.missingEvidence)}
                  </button>
                  <button
                    className={activeTab === tabs[3] ? styles.mobileContractTabActive : ""}
                    type="button"
                    onClick={() => setActiveTab(tabs[3])}
                  >
                    Docs
                  </button>
                  <button
                    className={activeTab === tabs[4] ? styles.mobileContractTabActive : ""}
                    type="button"
                    onClick={() => setActiveTab(tabs[4])}
                  >
                    Reports
                  </button>
                </nav>
                {coverageTabActive ? (
                  <CoveragePanel contract={contract} requirements={requirements} sites={coverage_sites} month={window_dates.label} mobile />
                ) : missingEvidenceTabActive ? (
                  <MissingEvidencePanel contractId={contractId} rows={gap_rows} due={contract.due} mobile />
                ) : documentsTabActive ? (
                  <DocumentsPanel
                    documents={documents}
                    uploading={uploading}
                    onUpload={() => file_input.current?.click()}
                    onDownload={(id) => run_in_background(open_document(id))}
                    mobile
                  />
                ) : reportsTabActive ? (
                  <ReportsPanel reports={reports} summary={report_summary} onDownload={download_report} mobile />
                ) : (
                  <>
                    <section className={styles.mobileCoverageSummary} aria-label="Coverage this month">
                      <div>
                        <span>COVERAGE THIS MONTH</span>
                        <strong>{coverage_text}</strong>
                      </div>
                      <div>
                        <small>Target {contract.target}%</small>
                        <small>{fmt_count(contract.missingEvidence)} missing</small>
                      </div>
                    </section>
                    <section className={styles.mobileRequirementList} aria-label="Contract requirements">
                      {requirements.length === 0 ? <EmptyBasket compact title="No requirements yet" /> : null}
                      {lib_paging.rows.map((item) => (
                        <MobileRequirementCard item={item} key={item.id} onEdit={setEditRequirement} />
                      ))}
                      {requirements.length > 0 ? <Pagination state={lib_paging} noun="requirements" /> : null}
                    </section>
                    <button className={styles.mobileAddRequirement} type="button" onClick={() => setAddRequirementOpen(true)}>
                      <Icon name="plus" size={16} />
                      Requirement
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
        {addRequirementOpen ? (
          <AddRequirementModal
            sites={api?.sites ?? []}
            busy={saving}
            error={saveError}
            onClose={() => {
              setAddRequirementOpen(false);
              setSaveError(null);
            }}
            onSave={(body) => run_in_background(save_requirement(body))}
          />
        ) : null}
        {editRequirement ? (
          <AddRequirementModal
            key={editRequirement.id}
            mode="edit"
            initialRequirement={editRequirement}
            sites={api?.sites ?? []}
            busy={saving}
            error={saveError}
            onClose={() => {
              setEditRequirement(null);
              setSaveError(null);
            }}
            onSave={(body) => run_in_background(save_requirement(body))}
            onArchive={() => run_in_background(archive_requirement(editRequirement.id))}
          />
        ) : null}
      </section>
      <MobileFooter />
    </main>
  );
}
