"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, api_request, download_file } from "@/lib/api";
import styles from "./page.module.css";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type Row = Record<string, string | number | null | undefined>;
type Totals = {
  required?: number;
  verified?: number;
  pending?: number;
  missing?: number;
  coverage_percent?: number | null;
  meets_target?: boolean | null;
};
type Snapshot = {
  contract?: { reference: string; name: string; client: string | null; start_date: string; end_date: string; target_percent: number };
  period?: { from: string; to: string };
  sites?: { name: string; address: string | null }[];
  summary?: Totals | null;
  requirements?: (Row & Totals)[];
  gaps?: Row[] | null;
  activities?: Row[] | null;
  photos?: Row[] | null;
  corrective_actions?: Row[] | null;
  approvals?: Row[] | null;
};
type PublicReport = { title: string; generated_at: string | null; snapshot: Snapshot | null; expires_at: string | null };

const day = (iso?: string | null): string =>
  iso
    ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "—";
const text = (value: string | number | null | undefined): string =>
  value === null || value === undefined || value === "" ? "—" : String(value).replace(/_/g, " ");

/** A titled table of rows with the chosen columns. */
function Section({
  title,
  rows,
  columns,
}: {
  title: string;
  rows: Row[] | null | undefined;
  columns: { key: string; label: string; date?: boolean }[];
}) {
  if (!rows) return null;
  return (
    <section className={styles.card}>
      <h2 className={styles.h2}>{title}</h2>
      {rows.length === 0 ? (
        <p className={styles.small}>Nothing to report.</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {columns.map((column) => (
                  <td key={column.key}>{column.date ? day(String(row[column.key] ?? "") || null) : text(row[column.key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

/** The read-only report a client opens from a shared link (no sign-in). */
export default function PublicReportPage() {
  const params = useParams<{ token?: string }>();
  const token = params?.token ?? "";
  const [report, setReport] = useState<PublicReport | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    api_request<PublicReport>(`/api/public/reports/${encodeURIComponent(token)}`, { workspace_id: null })
      .then((data) => {
        if (active) setReport(data);
      })
      .catch((error) => {
        if (active)
          setProblem(
            error instanceof ApiError && error.status === 410
              ? "This link has expired or was withdrawn. Ask the sender for a new one."
              : error instanceof ApiError && error.status === 404
                ? "We couldn't find this report. Check the link and try again."
                : "We couldn't open this report. Please try again.",
          );
      });
    return () => {
      active = false;
    };
  }, [token]);

  /** Saves the frozen report as a PDF. */
  const save = async () => {
    setDownloading("pdf");
    try {
      await download_file(`/api/public/reports/${encodeURIComponent(token)}/download?format=pdf`, null, "report.pdf");
    } catch {
      setProblem("The download failed. Please try again.");
    } finally {
      setDownloading(null);
    }
  };

  if (problem && !report)
    return (
      <main className={styles.page}>
        <div className={`${styles.card} ${styles.message}`}>
          <p>{problem}</p>
        </div>
      </main>
    );
  if (!report)
    return (
      <main className={styles.page}>
        <p role="status" className={styles.message}>
          Opening report…
        </p>
      </main>
    );

  const snap = report.snapshot ?? {};
  const summary = snap.summary;
  return (
    <main className={styles.page}>
      <div className={styles.sheet}>
        <span className={styles.brand}>PureHive report</span>
        <section className={styles.card}>
          <h1 className={styles.title}>{report.title}</h1>
          <p className={styles.meta}>
            {[snap.contract?.client, snap.contract?.reference, snap.period ? `${day(snap.period.from)} – ${day(snap.period.to)}` : null]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {snap.sites?.length ? <p className={styles.meta}>Sites: {snap.sites.map((site) => site.name).join(", ")}</p> : null}
          <p className={styles.small}>
            Generated {day(report.generated_at)}
            {report.expires_at ? ` · link valid until ${day(report.expires_at)}` : ""}
          </p>
          <div className={styles.actions}>
            <button className={styles.button} type="button" disabled={downloading !== null} onClick={() => run_in_background(save())}>
              {downloading === "pdf" ? "Preparing…" : "Download PDF"}
            </button>
          </div>
          {problem ? (
            <p role="alert" className={styles.small} style={{ color: "#b42318" }}>
              {problem}
            </p>
          ) : null}
        </section>

        {summary ? (
          <section className={`${styles.card} ${styles.stats}`} aria-label="Summary">
            <div className={styles.stat}>
              <strong>
                {summary.coverage_percent === null || summary.coverage_percent === undefined ? "—" : `${summary.coverage_percent}%`}
              </strong>
              <span>Evidence coverage{snap.contract ? ` · target ${snap.contract.target_percent}%` : ""}</span>
            </div>
            <div className={styles.stat}>
              <strong>
                {fmt_count(summary.verified ?? 0)} / {fmt_count(summary.required ?? 0)}
              </strong>
              <span>Required records verified</span>
            </div>
            <div className={styles.stat}>
              <strong>{fmt_count(summary.missing ?? 0)}</strong>
              <span>Not evidenced</span>
            </div>
            {summary.meets_target !== null && summary.meets_target !== undefined ? (
              <div className={styles.stat}>
                <strong>
                  <span className={`${styles.pill} ${summary.meets_target ? styles.pillOk : styles.pillBad}`}>
                    {summary.meets_target ? "Target met" : "Below target"}
                  </span>
                </strong>
              </div>
            ) : null}
          </section>
        ) : null}

        <Section
          title="Requirements"
          rows={snap.requirements?.map((item) => ({
            reference: item.reference,
            wording: item.wording,
            verified: `${item.verified ?? 0} / ${item.required ?? 0}`,
            coverage: item.coverage_percent === null || item.coverage_percent === undefined ? "—" : `${item.coverage_percent}%`,
          }))}
          columns={[
            { key: "reference", label: "Ref" },
            { key: "wording", label: "Requirement" },
            { key: "verified", label: "Verified" },
            { key: "coverage", label: "Coverage" },
          ]}
        />
        <Section
          title="Gaps"
          rows={snap.gaps}
          columns={[
            { key: "requirement", label: "Requirement" },
            { key: "site", label: "Site" },
            { key: "due_date", label: "Due", date: true },
            { key: "status", label: "Status" },
            { key: "explanations", label: "Note" },
          ]}
        />
        <Section
          title="Work done"
          rows={snap.activities}
          columns={[
            { key: "site", label: "Site" },
            { key: "activity", label: "Activity" },
            { key: "verified_inspections", label: "Verified inspections" },
          ]}
        />
        <Section
          title="Corrective actions"
          rows={snap.corrective_actions}
          columns={[
            { key: "title", label: "Issue" },
            { key: "site", label: "Site" },
            { key: "priority", label: "Priority" },
            { key: "status", label: "Status" },
            { key: "resolved_at", label: "Resolved", date: true },
          ]}
        />
        <Section
          title="Approvals"
          rows={snap.approvals}
          columns={[
            { key: "site", label: "Site" },
            { key: "work_date", label: "Work date", date: true },
            { key: "approved_by", label: "Approved by" },
            { key: "decided_at", label: "Approved on", date: true },
            { key: "location", label: "Location" },
          ]}
        />
        {snap.photos ? (
          <p className={styles.small}>
            {fmt_count(snap.photos.length)} photo record{snap.photos.length === 1 ? "" : "s"} are included in the downloaded report.
          </p>
        ) : null}
      </div>
    </main>
  );
}
