"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { FileThumb } from "@/components/FilePhoto";
import { short_ref, state_label, when_label, type ApiRecordDetail } from "@/lib/work_types";
import { useResource } from "@/store/useResource";
import styles from "./page.module.css";
import DemoSkeleton from "@/components/DemoSkeleton";
import { fmt_count } from "@/lib/format";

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

type HistoryEntry = { kind: "submitted" | "verified" | "rejected"; title: string; detail: string };
const historyIcon: Record<HistoryEntry["kind"], IconName> = { submitted: "camera", verified: "check", rejected: "x" };

/** Turns each revision into "submitted" and, once decided, "verified" or "rejected" lines. */
const build_history = (record: ApiRecordDetail): HistoryEntry[] =>
  record.history.flatMap((revision) => [
    { kind: "submitted" as const, title: revision.revision_number > 1 ? `Resubmitted (version ${revision.revision_number})` : "Submitted", detail: `${when_label(revision.submitted_at)} · ${fmt_count(revision.files.length)} photos` },
    ...(revision.decided_at ? [{ kind: revision.status === "verified" ? ("verified" as const) : ("rejected" as const), title: revision.status === "verified" ? "Verified by your supervisor" : "Rejected by your supervisor", detail: `${when_label(revision.decided_at)}${revision.decision_reason ? ` · ${revision.decision_reason}` : ""}` }] : []),
  ]);

export default function OperatorEvidenceDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const detail = useResource<{ record: ApiRecordDetail } | ApiRecordDetail>(`evidence:detail:${params?.id}`, params?.id ? `/api/evidence/${params.id}` : null);
  const record = detail.data ? ("record" in detail.data ? detail.data.record : detail.data) : null;
  const [active, setActive] = useState(0);

  if (!record) {
    if (detail.loading) return <main className={styles.page}><AdminSidebar role="operator" /><section className={styles.main}><div className={styles.content}><DemoSkeleton variant="recordDetail" /></div></section></main>;
    return (
      <main className={styles.page}>
        <AdminSidebar role="operator" />
        <section className={styles.main}>
          <DashboardTopbar breadcrumb="My records" className={styles.topbar} />
          <div className={styles.content}>
            <div className={styles.notFound}>
              <h1>Record not found</h1>
              <p>{detail.error ?? "We couldn't find that record in your submissions."}</p>
              <Link className={styles.backLink} href="/operative/records">Back to My records</Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const revision = record.current_revision_detail;
  const files = revision.files;
  const photoIndexes = files.map((_, index) => index);
  const ref = short_ref("EV", record.record_id);
  const site = record.site?.name ?? "";
  const title = record.contract ? `${record.contract.reference}` : "Inspection";
  const passed = revision.checklist.filter((item) => item.result === "pass").length;
  const failed = revision.checklist.filter((item) => item.result === "fail").length;
  const rejection = record.state === "rejected" ? record.decision_reason : null;
  const meta = (
    <div className={styles.chips}>
      <span><Icon name="clock" size={13} />{when_label(revision.submitted_at)}</span>
      <span><Icon name="pin" size={13} />{record.gps.unverified ? "Location not confirmed" : "Location confirmed"}</span>
    </div>
  );
  const linked_text = record.contract ? `Linked to ${record.contract.reference} · ${record.contract.name}` : "Not linked to a contract yet — your supervisor will match it";
  const linked = <div className={styles.linked}><Icon name="link" size={14} /><span>{linked_text}</span></div>;
  const linkedDesktop = linked;
  const history = (
    <section className={styles.card} aria-label="History">
      <h2>History</h2>
      <ol className={styles.history}>
        {build_history(record).map((entry) => (
          <li className={styles[`history_${entry.kind}`]} key={`${entry.title}-${entry.detail}`}>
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
        <DashboardTopbar breadcrumb={`My records / ${ref}`} className={styles.topbar} />
        <header className={styles.mobileBar}>
          <button className={styles.mobileBack} type="button" onClick={() => router.push("/operative/records")} aria-label="Back to My records"><Icon name="back" size={18} /></button>
          <h1>Evidence {ref}</h1>
          <span />
        </header>

        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <Link className={styles.headerBack} href="/operative/records" aria-label="Back to My records"><Icon name="back" size={18} /></Link>
            <div className={styles.headerCopy}><h1>{record.activity_name ?? title}</h1><p>{ref} · {site}</p></div>
            <span className={`${styles.pill} ${styles[`pill_${record.state}`]}`}>{state_label[record.state]}</span>
          </header>

          <div className={styles.layout}>
            <div className={styles.gallery}>
              <FileThumb className={styles.hero} src={files[active]?.url ?? null} alt={`Photo ${active + 1} of ${fmt_count(files.length)}`} />
              <div className={styles.dots} aria-hidden="true">{photoIndexes.map((index) => <i className={index === active ? styles.dotOn : ""} key={index} />)}</div>
              <div className={styles.thumbs}>
                {photoIndexes.map((index) => (
                  <button className={index === active ? styles.thumbOn : ""} type="button" key={index} onClick={() => setActive(index)} aria-label={`Show photo ${index + 1}`} aria-pressed={index === active}><FileThumb className={styles.thumbImage} src={files[index].url} alt={`Photo ${index + 1}`} style={{ display: "block", width: "100%", height: "100%" }} /></button>
                ))}
              </div>
            </div>

            <div className={styles.side}>
              <div className={`${styles.mobileTitle}`}><h2>{record.activity_name ?? title}</h2><p>{site}</p></div>
              <section className={`${styles.card} ${styles.metaCard}`}>
                {meta}
                <span className={styles.desktopOnly}>{linkedDesktop}</span>
                <span className={styles.mobileOnly}>{linked}</span>
                <dl className={styles.desktopOnly}>
                  <div><dt>Checklist</dt><dd>{fmt_count(passed)} passed · {failed} failed</dd></div>
                  <div><dt>Notes</dt><dd>{revision.notes ?? "No notes added."}</dd></div>
                </dl>
              </section>
              {rejection ? (
                <div className={styles.rejection}>
                  <span>Your supervisor: “{rejection}”</span>
                  <Link href={`/operative/record?redo=${record.record_id}`}><Icon name="refresh" size={14} />Redo</Link>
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
