import { fmt_count } from "@/lib/format";
import styles from "./ReportPaper.module.css";

export type PaperSnapshot = {
  generated_at: string;
  timezone?: string;
  contract: { reference: string; name: string; client: string | null; target_percent: number };
  period: { from: string; to: string };
  sites: { name: string }[];
  summary: {
    required: number;
    verified: number;
    pending?: number;
    missing: number;
    not_required?: number;
    coverage_percent: number | null;
    meets_target: boolean | null;
  } | null;
  requirements: { reference: string; wording: string; required: number; verified: number; coverage_percent: number | null }[];
  gaps: { requirement?: string; site?: string | null; due_date: string; status: string; explanations?: string[] }[] | null;
  activities: { site?: string; activity: string; verified_inspections: number }[] | null;
  corrective_actions: { title: string; site?: string; priority: string; status: string }[] | null;
  approvals: { work_date: string; site?: string; approved_by: string | null; location?: string }[] | null;
  photos: { record_id: string; requirement?: string; site?: string; work_date: string; file_url?: string }[] | null;
};

/** The photos grouped by requirement, each group with the requirement's wording. */
const photo_groups = (snapshot: PaperSnapshot): { reference: string; wording: string; photos: NonNullable<PaperSnapshot["photos"]> }[] => {
  const photos = snapshot.photos ?? [];
  const wording = new Map(snapshot.requirements.map((row) => [row.reference, row.wording]));
  return [...new Set(photos.map((photo) => photo.requirement ?? "Other"))].map((reference) => ({
    reference,
    wording: wording.get(reference) ?? "",
    photos: photos.filter((photo) => (photo.requirement ?? "Other") === reference),
  }));
};

/** "in_progress" as "In progress". */
const label = (value: unknown): string => {
  const text = (typeof value === "string" ? value : typeof value === "number" ? String(value) : "").replace(/_/g, " ").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
};

/** A calendar day as people read it, e.g. "13 Dec 2026". */
const day_text = (iso: string): string =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso.slice(0, 10)}T12:00:00Z`),
  );

/** The moment the report was made, in the site's time zone. */
const time_text = (iso: string, zone: string): string =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: zone }).format(new Date(iso));

const percent = (value: number | null): string => (value === null ? "no requirement" : `${value}%`);

/** The colour a status word is drawn in; the same words get the same colours in the PDF. */
const tone_of = (word: string): string => {
  if (["Met", "Verified", "Resolved", "Confirmed"].includes(word)) return styles.good;
  if (["Gap", "Missing", "Insufficient proof", "High", "Open", "Reopened", "Not confirmed"].includes(word)) return styles.bad;
  if (["Excused", "Medium", "In progress", "Assigned", "Awaiting verification"].includes(word)) return styles.warn;
  return styles.neutral;
};

function Tag({ word }: { word: string }) {
  return word ? <span className={`${styles.tag} ${tone_of(word)}`}>{word}</span> : null;
}

function Heading({ title }: { title: string }) {
  return (
    <h3 className={styles.heading}>
      <i />
      {title}
    </h3>
  );
}

/** A table laid out in the same column widths as the PDF. Columns marked `tag` draw their text as a status tag. */
function Table({
  columns,
  rows,
  wide,
}: {
  columns: { label: string; width: number; right?: boolean; tag?: boolean }[];
  rows: string[][];
  wide?: boolean;
}) {
  const template = columns.map((column) => `${column.width}px`).join(" ");
  return (
    <div className={`${styles.table} ${wide ? styles.tableWide : ""}`} role="table">
      <div className={styles.tableHead} style={{ gridTemplateColumns: template }} role="row">
        {columns.map((column) => (
          <span key={column.label} className={column.right ? styles.right : ""} role="columnheader">
            {column.label}
          </span>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className={styles.none}>Nothing to show for this period.</p>
      ) : (
        rows.map((row, index) => (
          <div className={styles.tableRow} style={{ gridTemplateColumns: template }} key={index} role="row">
            {row.map((cell, position) => (
              <span
                key={position}
                className={`${position === 0 ? styles.first : ""} ${columns[position].right ? styles.right : ""}`}
                role="cell"
              >
                {columns[position].tag ? <Tag word={cell} /> : cell}
              </span>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

/** The report as the PDF draws it: same order, wording, colours and column widths (1 point = 1 pixel, then enlarged to fit). */
export function ReportPaper({ snapshot }: { snapshot: PaperSnapshot }) {
  const { contract, summary } = snapshot;
  const met = summary?.meets_target ?? null;
  const gap_label = (status: string) => label(status);
  return (
    <article className={styles.paper} aria-label="Report preview, as it will appear in the PDF">
      <div className={styles.brandStrip}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the platform logo, a static file. */}
        <img className={styles.mark} src="/assets/signup/logo-mark.svg" alt="" width={21} height={20} />
        <strong>PureHive ESG</strong>
        <span className={styles.kind}>Evidence report</span>
      </div>
      <div className={styles.titleBlock}>
        <small>Prepared for</small>
        <h2>{contract.client ?? "Client"} service report</h2>
        <p className={styles.contract}>
          {contract.reference} · {contract.name}
        </p>
        <p className={styles.meta}>
          {day_text(snapshot.period.from)} – {day_text(snapshot.period.to)} · Generated{" "}
          {time_text(snapshot.generated_at, snapshot.timezone ?? "UTC")}
        </p>
        <p className={styles.meta}>Sites: {snapshot.sites.map((site) => site.name).join(", ") || "—"}</p>
      </div>
      {summary ? (
        <>
          <div className={styles.tiles}>
            <div>
              <strong>{summary.coverage_percent === null ? "—" : `${summary.coverage_percent}%`}</strong>
              <span>Evidence coverage</span>
            </div>
            <div>
              <strong>{fmt_count(summary.verified)}</strong>
              <span>Verified</span>
            </div>
            <div>
              <strong>{fmt_count(summary.required)}</strong>
              <span>Required</span>
            </div>
            <div>
              <strong>{fmt_count(summary.missing)}</strong>
              <span>Missing</span>
            </div>
          </div>
          <p className={styles.targetLine}>
            Target {contract.target_percent}% ·{" "}
            <b className={met === null ? styles.neutralText : met ? styles.goodText : styles.badText}>
              {met === null ? "No requirement" : met ? "Target met" : "Below target"}
            </b>{" "}
            · {fmt_count(summary.pending ?? 0)} pending review · {fmt_count(summary.not_required ?? 0)} excused
          </p>
        </>
      ) : null}
      <Heading title="Performance by requirement" />
      <Table
        columns={[
          { label: "Requirement", width: 239 },
          { label: "Verified", width: 80, right: true },
          { label: "Coverage", width: 80, right: true },
          { label: "Result", width: 100, tag: true },
        ]}
        rows={snapshot.requirements.map((row) => [
          `${row.reference}  ${row.wording}`,
          `${fmt_count(row.verified)} of ${fmt_count(row.required)}`,
          percent(row.coverage_percent),
          row.coverage_percent === null ? "" : row.coverage_percent >= contract.target_percent ? "Met" : "Gap",
        ])}
      />
      {snapshot.gaps ? (
        <>
          <Heading title="Gaps and explanations" />
          <Table
            columns={[
              { label: "Due", width: 80 },
              { label: "Requirement", width: 90 },
              { label: "Site", width: 130 },
              { label: "Status", width: 99, tag: true },
              { label: "Explanation", width: 100 },
            ]}
            rows={snapshot.gaps.map((gap) => [
              day_text(gap.due_date),
              gap.requirement ?? "",
              gap.site ?? "All sites",
              gap_label(gap.status),
              (gap.explanations ?? []).join("; "),
            ])}
          />
        </>
      ) : null}
      {snapshot.activities ? (
        <>
          <Heading title="Activities" />
          <Table
            columns={[
              { label: "Site", width: 200 },
              { label: "Activity", width: 199 },
              { label: "Inspections", width: 100, right: true },
            ]}
            rows={snapshot.activities.map((row) => [row.site ?? "", row.activity, fmt_count(row.verified_inspections)])}
          />
        </>
      ) : null}
      {snapshot.corrective_actions ? (
        <>
          <Heading title="Corrective actions" />
          <Table
            columns={[
              { label: "Issue", width: 220 },
              { label: "Site", width: 119 },
              { label: "Priority", width: 70, tag: true },
              { label: "Status", width: 90, tag: true },
            ]}
            rows={snapshot.corrective_actions.map((row) => [row.title, row.site ?? "", label(row.priority), label(row.status)])}
          />
        </>
      ) : null}
      {snapshot.approvals ? (
        <>
          <Heading title="Approvals" />
          <Table
            columns={[
              { label: "Date", width: 90 },
              { label: "Site", width: 170 },
              { label: "Approved by", width: 139 },
              { label: "Location", width: 100, tag: true },
            ]}
            rows={snapshot.approvals.map((row) => [
              day_text(row.work_date),
              row.site ?? "",
              row.approved_by ?? "n/a",
              row.location ? label(row.location) : "",
            ])}
          />
        </>
      ) : null}
      {snapshot.photos ? (
        <>
          <Heading title="Photographic evidence" />
          {snapshot.photos.length === 0 ? (
            <p className={styles.note}>No photographs were recorded for the verified work in this period.</p>
          ) : (
            photo_groups(snapshot).map((group) => (
              <div className={styles.photoGroup} key={group.reference}>
                <strong>
                  {group.reference}
                  {group.wording ? ` · ${group.wording}` : ""}
                </strong>
                <div className={styles.photoGrid}>
                  {group.photos.map((photo, index) => (
                    <figure key={`${photo.record_id}-${index}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- photos come from S3 at their own URLs. */}
                      {photo.file_url ? (
                        <img src={photo.file_url} alt={`${group.reference} on ${day_text(photo.work_date)}`} loading="lazy" />
                      ) : (
                        <span className={styles.photoMissing}>Photo not available</span>
                      )}
                      <figcaption>
                        {day_text(photo.work_date)} · {photo.site ?? ""}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ))
          )}
        </>
      ) : null}
      <footer className={styles.footer}>
        <span>Records are time-stamped and verified in PureHive ESG</span>
        <span>PureHive ESG</span>
      </footer>
    </article>
  );
}
