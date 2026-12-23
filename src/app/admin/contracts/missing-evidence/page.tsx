"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useRouter } from "next/navigation";
import { ApiError, new_idempotency_key } from "@/lib/api";
import { query_string, useAction, useResource } from "@/store/useResource";
import shell from "../../dashboard/page.module.css";
import styles from "./page.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "bell"
  | "building"
  | "calendar"
  | "check"
  | "chevron-down"
  | "chevron-left"
  | "clipboard"
  | "contract"
  | "file"
  | "grid"
  | "link"
  | "logout"
  | "message"
  | "more"
  | "search"
  | "settings"
  | "sites"
  | "team"
  | "x";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  building: <path d="M5 21V5l7-3 7 3v16M8 8h1m3 0h1m3 0h1M8 12h1m3 0h1m3 0h1M8 16h1m3 0h1m3 0h1M10 21v-3h4v3" />,
  calendar: <path d="M5 4h14v16H5V4Zm3-2v4m8-4v4M5 9h14" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  link: <path d="m9 15-1 1a4 4 0 0 1-6-6l3-3a4 4 0 0 1 6 0m4 3 1-1a4 4 0 0 1 6 6l-3 3a4 4 0 0 1-6 0m-5-4 8-8" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <path d="M6 12h.01M12 12h.01M18 12h.01" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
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

type ContractCoverage = { contract_id: string; reference: string; missing: number };
type ApiGap = {
  occurrence_key: string;
  requirement_id: string;
  site_id: string;
  due_date: string;
  period_start: string;
  period_end: string;
  reasons: string[];
  explanation_count: number;
  request_count: number;
};
type GapRow = {
  id: string;
  requirement: string;
  contract: string;
  site: string;
  missing: string;
  gap: string;
  due: string;
  dueTone?: "urgent";
};
type Panel = { kind: "request" | "explain" | "exempt"; gap: GapRow } | null;

/** "3 Dec" from a stored date. */
const short_date = (date: string): string => new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function MissingEvidencePage() {
  const router = useRouter();
  const act = useAction();
  const dash = useResource<{ coverage: { by_contract: ContractCoverage[] } }>("dashboard:me", "/api/dashboard");
  const with_gaps = (dash.data?.coverage.by_contract ?? []).filter((contract) => contract.missing > 0);
  const [picked_contract, setFilter] = useState<string | null>(null);
  const filter = picked_contract ?? with_gaps[0]?.contract_id ?? "";
  const gaps_res = useResource<{ gaps: ApiGap[] }>(
    `gaps:${filter}`,
    filter ? `/api/contracts/${filter}/gaps${query_string({ page_size: 100 })}` : null,
  );
  const reqs = useResource<{
    requirements: { requirement_id: string; reference: string; current_version?: { wording: string } | null; wording?: string }[];
  }>(`requirements:${filter}`, filter ? `/api/contracts/${filter}/requirements` : null);
  const sites = useResource<{ sites: { site_id: string; name: string }[] }>("sites:all", "/api/sites?page_size=100");
  const team = useResource<{ members: { user_id: string; full_name: string; role: string }[] }>("team:members", "/api/team");
  const loading = dash.loading && !dash.data;
  const [panel, setPanel] = useState<Panel>(null);
  const [text, setText] = useState("");
  const [recipient, setRecipient] = useState("");
  const [busy, setBusy] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [dateRange, setDateRange] = useState("This month");
  const [openAction, setOpenAction] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const contract_ref = with_gaps.find((contract) => contract.contract_id === filter)?.reference ?? "";
  const dateRef = useRef<HTMLDivElement | null>(null);
  const actionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!dateOpen && !openAction) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && (dateRef.current?.contains(event.target) || actionRef.current?.contains(event.target))) return;
      setDateOpen(false);
      setOpenAction(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [dateOpen, openAction]);

  const showNotice = (message: string) => {
    setNotice(message);
    setOpenAction(null);
    window.setTimeout(() => setNotice(""), 2400);
  };

  const visibleGaps: GapRow[] = (gaps_res.data?.gaps ?? []).map((gap) => {
    const requirement = reqs.data?.requirements.find((item) => item.requirement_id === gap.requirement_id);
    return {
      id: gap.occurrence_key,
      requirement: requirement?.current_version?.wording ?? requirement?.wording ?? requirement?.reference ?? "Requirement",
      contract: contract_ref,
      site: sites.data?.sites.find((site) => site.site_id === gap.site_id)?.name ?? "",
      missing:
        gap.period_start === gap.period_end
          ? short_date(gap.period_start)
          : `${short_date(gap.period_start)} – ${short_date(gap.period_end)}`,
      gap: gap.reasons.includes("insufficient_proof") ? "Not enough proof" : "No evidence",
      due: short_date(gap.due_date),
    };
  });
  const paging = usePagination(visibleGaps, filter ?? "");
  const recipients = (team.data?.members ?? []).filter((member) => member.role !== "admin");

  /** Sends the chosen gap action (request, explanation or exemption) and shows the server's answer. */
  const submit_panel = async () => {
    if (!panel) return;
    const path = { request: "evidence-requests", explain: "explanations", exempt: "exemptions" }[panel.kind];
    const body =
      panel.kind === "request"
        ? { occurrence_key: panel.gap.id, recipient_user_id: recipient || recipients[0]?.user_id, message: text.trim() }
        : panel.kind === "explain"
          ? { occurrence_key: panel.gap.id, text: text.trim() }
          : { occurrence_key: panel.gap.id, reason: text.trim() };
    setBusy(true);
    try {
      await act({
        method: "POST",
        path: `/api/contracts/${filter}/gaps/${path}`,
        body,
        idempotency_key: new_idempotency_key(),
        invalidate: ["gaps", "dashboard", "contracts"],
      });
      showNotice(
        panel.kind === "request"
          ? "Request sent."
          : panel.kind === "explain"
            ? "Explanation saved. It will show in the report."
            : "Marked not required. The reason will show in the report.",
      );
      setPanel(null);
      setText("");
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : "That didn't go through. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className={shell.page}>
      <AdminSidebar />
      <section className={shell.main}>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>Contracts / Missing evidence</p>
          <GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="missingEvidence" />
          ) : (
            <>
              <div className={styles.pageHeader}>
                <div className={styles.headingRow}>
                  <Link className={styles.backButton} href="/admin/contracts" aria-label="Back to contracts">
                    <Icon name="chevron-left" size={20} />
                  </Link>
                  <div>
                    <h1>Missing evidence</h1>
                    <p>Requirements without enough verified evidence. Fix these before reports are sent.</p>
                  </div>
                </div>
              </div>
              <div className={styles.warningBanner}>
                <span className={styles.warningIcon}>
                  <Icon name="alert" size={18} />
                </span>
                <div>
                  <strong>
                    {with_gaps.reduce((total, contract) => total + contract.missing, 0)} gaps across {fmt_count(with_gaps.length)} contract
                    {with_gaps.length === 1 ? "" : "s"} this month
                  </strong>
                  <p>Gaps left open will appear in the client report as “No evidence”, with your explanation if you add one.</p>
                </div>
              </div>
              <div className={styles.toolbar}>
                <div className={styles.filterChips}>
                  {with_gaps.map((item) => (
                    <button
                      className={`${styles.filterChip} ${filter === item.contract_id ? styles.filterChipActive : ""}`}
                      type="button"
                      key={item.contract_id}
                      onClick={() => setFilter(item.contract_id)}
                    >
                      {item.reference} · {item.missing}
                    </button>
                  ))}
                </div>
                <div className={styles.datePicker} ref={dateRef} hidden>
                  <button
                    className={styles.dateButton}
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={dateOpen}
                    onClick={() => setDateOpen((current) => !current)}
                  >
                    <Icon name="calendar" size={17} />
                    <span>{dateRange}</span>
                    <Icon name="chevron-down" size={16} />
                  </button>
                  {dateOpen ? (
                    <div className={styles.dateMenu} role="listbox">
                      {["This month", "Next 30 days", "All open gaps"].map((option) => (
                        <button
                          type="button"
                          role="option"
                          aria-selected={dateRange === option}
                          key={option}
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
              </div>
              {notice ? (
                <div className={styles.notice} role="status">
                  {notice}
                </div>
              ) : null}
              <section className={styles.gapsTable} aria-label="Missing evidence requirements">
                <div className={styles.tableHeader}>
                  <span>Requirement</span>
                  <span>Site</span>
                  <span>Missing for</span>
                  <span>Gap</span>
                  <span>Report due</span>
                  <span aria-hidden="true" />
                </div>
                {paging.rows.map((gap) => (
                  <div className={styles.tableRow} key={gap.id}>
                    <div className={styles.requirementCell}>
                      <strong>{gap.requirement}</strong>
                      <small>{gap.contract}</small>
                    </div>
                    <span className={styles.siteCell}>{gap.site}</span>
                    <span>{gap.missing}</span>
                    <span>{gap.gap}</span>
                    <span className={gap.dueTone === "urgent" ? styles.urgentDue : ""}>{gap.due}</span>
                    <div className={styles.rowActions} ref={openAction === gap.id ? actionRef : undefined}>
                      <button
                        className={styles.linkAction}
                        type="button"
                        aria-label={`Link evidence for ${gap.requirement}`}
                        onClick={() => router.push(`/admin/contracts/${filter}/link-evidence?gap=${encodeURIComponent(gap.id)}`)}
                      >
                        <Icon name="link" size={16} />
                      </button>
                      <button
                        className={styles.moreAction}
                        type="button"
                        aria-label={`Actions for ${gap.requirement}`}
                        aria-expanded={openAction === gap.id}
                        onClick={() => setOpenAction((current) => (current === gap.id ? null : gap.id))}
                      >
                        <Icon name="more" size={18} />
                      </button>
                      {openAction === gap.id ? (
                        <div className={styles.actionMenu} role="menu">
                          <button
                            type="button"
                            onClick={() => router.push(`/admin/contracts/${filter}/link-evidence?gap=${encodeURIComponent(gap.id)}`)}
                          >
                            Link existing evidence
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPanel({ kind: "request", gap });
                              setOpenAction(null);
                            }}
                          >
                            Request from site
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPanel({ kind: "explain", gap });
                              setOpenAction(null);
                            }}
                          >
                            Add explanation
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPanel({ kind: "exempt", gap });
                              setOpenAction(null);
                            }}
                          >
                            Mark not required
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}
                {visibleGaps.length > 0 ? <Pagination state={paging} noun="gaps" /> : null}
              </section>
              {panel ? (
                <section className={styles.closeCard} role="dialog" aria-label="Close this gap">
                  <div>
                    <h2>
                      {panel.kind === "request"
                        ? "Request evidence"
                        : panel.kind === "explain"
                          ? "Add an explanation"
                          : "Mark as not required"}
                    </h2>
                    <p>
                      {panel.gap.requirement} · {panel.gap.site} · {panel.gap.missing}
                    </p>
                  </div>
                  {panel.kind === "request" ? (
                    <label>
                      Ask
                      <select value={recipient || recipients[0]?.user_id || ""} onChange={(event) => setRecipient(event.target.value)}>
                        {recipients.map((member) => (
                          <option key={member.user_id} value={member.user_id}>
                            {member.full_name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}
                  <textarea
                    aria-label="Details"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    rows={3}
                    placeholder={
                      panel.kind === "request"
                        ? "What do you need?"
                        : panel.kind === "explain"
                          ? "What happened? This shows in the client report."
                          : "Why isn't this required? (shown in the report)"
                    }
                  />
                  <div>
                    <button type="button" onClick={() => setPanel(null)}>
                      Cancel
                    </button>
                    <button type="button" disabled={busy || !text.trim()} onClick={() => run_in_background(submit_panel())}>
                      {busy ? "Saving…" : "Save"}
                    </button>
                  </div>
                </section>
              ) : null}
              {gaps_res.loading || reqs.loading ? <DemoSkeleton variant="list" /> : null}
              {with_gaps.length === 0 && !loading ? (
                <EmptyBasket title="No gaps this month" copy="Every required check has evidence." />
              ) : null}
            </>
          )}
        </div>
      </section>
      <MobileFooter />
    </main>
  );
}
