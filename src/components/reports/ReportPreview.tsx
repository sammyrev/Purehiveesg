/* eslint-disable @next/next/no-img-element -- The app shell uses local Figma-exported SVG assets. */
"use client";

import { Suspense, type ReactNode, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminSidebar } from "@/components/AdminSidebar";
import { ApiError, api_request, download_file, new_idempotency_key } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";
import { useResource } from "@/store/useResource";
import { to_api_date, type ReportContents } from "./reportParams";
import shell from "@/app/admin/dashboard/page.module.css";
import { reportsRoot, type ReportRole } from "./reportRoutes";
import styles from "./ReportPreview.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { ReportPaper, type PaperSnapshot } from "./ReportPaper";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "bell"
  | "check-circle"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "clipboard"
  | "contract"
  | "copy"
  | "download"
  | "file"
  | "grid"
  | "logout"
  | "message"
  | "send"
  | "settings"
  | "sites"
  | "team"
  | "x";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  "check-circle": <path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM9 12l2 2 4-4" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m14 5-7 7 7 7" />,
  "chevron-right": <path d="m10 5 7 7-7 7" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  copy: <path d="M9 9h10v10H9V9ZM5 15H4V4h11v1" />,
  download: <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  send: <path d="m3 4 18 8-18 8 4-8-4-8Zm4 8h14" />,
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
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

type Snapshot = PaperSnapshot;
type ApiSite = { site_id: string; name: string };
type ApiContract = { contract_id: string; name: string };
type ShareResult = { share_id: string; url: string };

const default_contents: ReportContents = {
  summary: true,
  gaps: true,
  activities: true,
  corrective_actions: true,
  approvals: true,
  photos: "four",
};

/** The period as shown in headings, e.g. "2025-11-01 to 2025-11-30". */
const compactPeriod = (from: string, to: string): string => `${from} to ${to}`;

const build_steps = [
  "Collecting verified records",
  "Checking coverage against each requirement",
  "Listing gaps and corrective actions",
  "Laying out your report",
];

/** Tells the person their report is being worked on: a spinner, the steps in turn, and a faint page taking shape. */
function ReportBuilding({ contract }: { contract: string }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setStep((current) => Math.min(current + 1, build_steps.length - 1)), 1800);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className={styles.building} role="status" aria-live="polite" aria-busy="true">
      <section className={styles.buildingCard}>
        <span className={styles.spinner} aria-hidden="true" />
        <h2>Preparing your report</h2>
        <p>
          {contract ? `We're putting together the evidence report for ${contract}.` : "We're putting together your evidence report."} This
          usually takes a few seconds, so please keep this page open.
        </p>
        <ol className={styles.buildSteps}>
          {build_steps.map((label, index) => (
            <li key={label} className={index < step ? styles.stepDone : index === step ? styles.stepNow : styles.stepLater}>
              <span aria-hidden="true">{index < step ? "✓" : ""}</span>
              {label}
            </li>
          ))}
        </ol>
        <div className={styles.buildBar} aria-hidden="true">
          <i style={{ width: `${((step + 1) / build_steps.length) * 100}%` }} />
        </div>
      </section>
      <div className={styles.ghostPaper} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

function ReportPreviewInner({ role = "admin" }: { role?: ReportRole }) {
  const reportsPath = reportsRoot(role);
  const router = useRouter();
  const token = useAppSelector((state) => state.auth.token);
  const sites = useResource<{ sites: ApiSite[] }>("sites:all", "/api/sites?page_size=100");
  const contracts = useResource<{ contracts: ApiContract[] }>("contracts:list:active", "/api/contracts?status=active&page_size=100");
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [clientEmail, setClientEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [report_id, setReportId] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [generated, setGenerated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [exporting, setExporting] = useState<"generate" | "download" | null>(null);
  const started = useRef(false);
  const search_params = useSearchParams();
  const selectedSite = search_params.get("site") ?? "";
  const selectedContract = search_params.get("contract") ?? "";
  const from = search_params.get("from") ?? "";
  const to = search_params.get("to") ?? "";
  const contents_text = search_params.get("contents") ?? "";

  /** Creates the draft once the lists are loaded, then builds its preview. A draft is only a draft until "Generate". */
  useEffect(() => {
    if (started.current || !sites.data || !contracts.data) return;
    const contract = contracts.data.contracts.find((item) => item.name === selectedContract);
    const period_start = to_api_date(from);
    const period_end = to_api_date(to);
    started.current = true;
    if (!contract || !period_start || !period_end) {
      run_in_background(Promise.resolve().then(() => setProblem("Choose a contract and a period first.")));
      return;
    }
    const site = sites.data.sites.find((item) => item.name === selectedSite);
    const contents = contents_text ? (JSON.parse(contents_text) as ReportContents) : default_contents;
    const body = {
      contract_id: contract.contract_id,
      period_start,
      period_end,
      contents,
    };
    // "All sites" means every site on the contract for an admin, but only the sites a supervisor is assigned to on it.
    const choose_sites = async (): Promise<{ site_ids: string[] } | { all_sites: true }> => {
      if (site) return { site_ids: [site.site_id] };
      if (role === "admin") return { all_sites: true };
      const detail = await api_request<{ contract: { sites: { site_id: string }[] } }>(`/api/contracts/${contract.contract_id}`, { token });
      return { site_ids: detail.contract.sites.map((item) => item.site_id) };
    };
    choose_sites()
      .then((scope) =>
        api_request<{ report: { report_id: string } }>("/api/reports", {
          method: "POST",
          token,
          body: { ...body, ...scope },
          headers: { "Idempotency-Key": new_idempotency_key() },
        }),
      )
      .then((created) => {
        setReportId(created.report.report_id);
        return api_request<{ snapshot: Snapshot }>(`/api/reports/${created.report.report_id}/preview`, { token });
      })
      .then((preview) => setSnapshot(preview.snapshot))
      .catch((error) => setProblem(error instanceof ApiError ? error.message : "We couldn't build the preview."));
  }, [sites.data, contracts.data, selectedContract, selectedSite, from, to, contents_text, token, role]);

  /** Closing the "Report ready" dialog (X, outside click or Done) returns to the reports list. */
  const close_export_modal = () => {
    setExportModalOpen(false);
    router.push(reportsPath);
  };

  const editOptions = () =>
    router.push(
      `${reportsPath}/new/contents?site=${encodeURIComponent(selectedSite)}&contract=${encodeURIComponent(selectedContract)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
    );

  /** Freezes the report (once) and then saves the file. A generated report cannot be changed, so this is the point of no return. */
  const generate_and_download = async () => {
    if (!report_id) return;
    setBusy(true);
    setExporting(generated ? "download" : "generate");
    setProblem(null);
    try {
      if (!generated) {
        await api_request(`/api/reports/${report_id}/generate`, {
          method: "POST",
          token,
          headers: { "Idempotency-Key": new_idempotency_key() },
        });
        setGenerated(true);
      }
      setExporting("download");
      await download_file(`/api/reports/${report_id}/download?format=pdf`, token, "report.pdf");
      setExportModalOpen(true);
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "We couldn't generate the report. Your draft is kept; please try again.");
    } finally {
      setBusy(false);
      setExporting(null);
    }
  };

  /** Creates the client link (and emails it only when an address is entered). */
  const share = async (send_email: boolean) => {
    if (!report_id) return;
    setBusy(true);
    setSending(send_email);
    setProblem(null);
    setNotice("");
    try {
      const result = await api_request<ShareResult>(`/api/reports/${report_id}/shares`, {
        method: "POST",
        token,
        body: { expires_in_days: 30, ...(send_email ? { send_email: true, recipient_email: clientEmail } : {}) },
        headers: { "Idempotency-Key": new_idempotency_key() },
      });
      const link = result.url;
      if (link && !send_email && navigator.clipboard) await navigator.clipboard.writeText(link);
      setNotice(send_email ? `Report sent to ${clientEmail}.` : "Secure share link copied. It expires in 30 days.");
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "We couldn't create the link.");
    } finally {
      setBusy(false);
      setSending(false);
    }
  };

  const period = snapshot ? compactPeriod(snapshot.period.from, snapshot.period.to) : "";
  const title = snapshot ? `${snapshot.contract.name} — ${period}` : problem ? "Report" : "Preparing your report…";

  return (
    <main className={shell.page}>
      <AdminSidebar role={role} />
      <section className={shell.main}>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>Reports / Preview report</p>
        </header>
        <div className={styles.content}>
          <header className={styles.mobilePreviewHeader}>
            <button type="button" aria-label="Back to report contents" onClick={editOptions}>
              <Icon name="chevron-left" size={18} />
            </button>
            <h1>Preview</h1>
            <span aria-hidden="true" />
          </header>
          <div className={styles.pageHeader}>
            <div className={styles.pageHeaderCopy}>
              <h1>Preview: {title}</h1>
              <p>
                {snapshot ? `${snapshot.sites.map((site) => site.name).join(", ")} · ${snapshot.contract.reference}` : selectedContract}
              </p>
            </div>
            <button className={styles.editButton} type="button" onClick={editOptions}>
              <img src="/assets/site-detail/edit.svg" alt="" />
              Edit options
            </button>
          </div>
          {problem && snapshot ? (
            <p className={styles.notice} role="alert">
              {problem}
            </p>
          ) : null}
          {problem && !snapshot ? (
            <EmptyBasket
              title="We couldn't build this report"
              copy={problem}
              action={
                <button className={styles.editButton} type="button" onClick={editOptions}>
                  Edit options
                </button>
              }
            />
          ) : null}
          {!snapshot && !problem ? <ReportBuilding contract={selectedContract} /> : null}
          {snapshot ? (
            <div className={styles.previewLayout}>
              <div className={styles.previewStage}>
                <ReportPaper snapshot={snapshot} />
              </div>
              <aside className={styles.exportPanel}>
                <section className={styles.exportCard}>
                  <h2>Export</h2>
                  <button
                    className={`${styles.exportAction} ${styles.exportPrimary}`}
                    type="button"
                    disabled={busy}
                    aria-busy={exporting !== null}
                    onClick={() => run_in_background(generate_and_download())}
                  >
                    {exporting !== null ? <span className={styles.buttonSpinner} aria-hidden="true" /> : <Icon name="download" size={20} />}
                    {exporting === "generate"
                      ? "Generating report…"
                      : exporting === "download"
                        ? "Preparing PDF…"
                        : generated
                          ? "Download PDF"
                          : "Generate & download PDF"}
                  </button>
                </section>
                <section className={styles.exportCard}>
                  <h2>Report checks</h2>
                  <div className={styles.checkList}>
                    <div className={`${styles.checkRow} ${styles.checkSuccess}`}>
                      <Icon name="check-circle" size={18} />
                      <span>Only supervisor-verified records are counted</span>
                    </div>
                    <div className={`${styles.checkRow} ${(snapshot.gaps?.length ?? 0) > 0 ? styles.checkWarning : styles.checkSuccess}`}>
                      <Icon name={(snapshot.gaps?.length ?? 0) > 0 ? "alert" : "check-circle"} size={18} />
                      <span>
                        {fmt_count(snapshot.gaps?.length ?? 0)} gap{(snapshot.gaps?.length ?? 0) === 1 ? "" : "s"} shown in this report
                      </span>
                    </div>
                  </div>
                </section>
                <section className={`${styles.exportCard} ${styles.sectionsCard}`}>
                  <h2>Sections</h2>
                  {[
                    ["Contract performance", true],
                    ["Operational activities", Boolean(snapshot.activities)],
                    ["Photographic evidence", Boolean(snapshot.photos)],
                    ["Corrective actions", Boolean(snapshot.corrective_actions)],
                    ["Supervisor approvals", Boolean(snapshot.approvals)],
                    ["Missing evidence", Boolean(snapshot.gaps)],
                  ]
                    .filter((row) => row[1])
                    .map((row) => (
                      <div className={styles.sectionRow} key={String(row[0])}>
                        <span>{String(row[0])}</span>
                        <span>Included</span>
                      </div>
                    ))}
                </section>
                {notice ? (
                  <p className={styles.notice} role="status">
                    {notice}
                  </p>
                ) : null}
              </aside>
            </div>
          ) : null}
        </div>
      </section>
      {exportModalOpen ? (
        <div className={styles.modalScrim} role="presentation" onMouseDown={close_export_modal}>
          <section
            className={styles.exportModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-ready-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div className={styles.modalHeaderCopy}>
                <h2 id="report-ready-title">Report ready</h2>
                <p>Saved to Reports. The report is locked: it keeps showing exactly what was generated.</p>
              </div>
              <button className={styles.modalClose} type="button" aria-label="Close export dialog" onClick={close_export_modal}>
                <Icon name="x" size={18} />
              </button>
            </header>
            <div className={styles.modalBody}>
              <div className={styles.successRow}>
                <Icon name="check-circle" size={20} />
                <span>Your file was saved. You can send the client a secure link below.</span>
              </div>
              <div className={styles.shareStack}>
                <strong>Send to client</strong>
                <div className={styles.shareRow}>
                  <label className={styles.emailField}>
                    <span>Client email</span>
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(event) => setClientEmail(event.target.value)}
                      placeholder="client@example.com"
                    />
                  </label>
                  <button
                    className={styles.sendButton}
                    type="button"
                    aria-busy={sending}
                    disabled={busy || !clientEmail.includes("@")}
                    onClick={() => run_in_background(share(true))}
                  >
                    {sending ? <i className={styles.buttonSpinner} aria-hidden="true" /> : <Icon name="send" size={18} />}
                    <span>{sending ? "Sending…" : "Send"}</span>
                  </button>
                </div>
              </div>
              {notice ? <p role="status">{notice}</p> : null}
              {problem ? <p role="alert">{problem}</p> : null}
            </div>
            <footer className={styles.modalFooter}>
              <span className={styles.modalFooterSpacer} />{" "}
              <button className={styles.doneButton} type="button" onClick={close_export_modal}>
                Done
              </button>
            </footer>
          </section>
        </div>
      ) : null}
    </main>
  );
}

/** Reads the report options from the address, which needs a Suspense boundary so the server and browser render the same first paint. */
export function ReportPreview({ role = "admin" }: { role?: ReportRole }) {
  return (
    <Suspense fallback={null}>
      <ReportPreviewInner role={role} />
    </Suspense>
  );
}
