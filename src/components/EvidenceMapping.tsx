"use client";

import { EmptyBasket } from "@/components/EmptyBasket";
import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { MobileFooter } from "@/components/MobileFooter";
import { ApiError, new_idempotency_key } from "@/lib/api";
import type { ApiRecord } from "@/lib/work_types";
import { FileImg } from "@/components/FilePhoto";
import { siteRoutes } from "@/components/sites/siteRoutes";
import type { ApiRequirementRow, ApiSiteDetail } from "@/components/sites/siteTypes";
import { useAction, useResource } from "@/store/useResource";
import styles from "./EvidenceMapping.module.css";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "alert"
  | "building"
  | "check"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "clock"
  | "contract"
  | "dash"
  | "grip"
  | "image"
  | "link"
  | "message"
  | "more"
  | "x";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  building: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  "chevron-right": <path d="m9 6 6 6-6 6" />,
  clock: <path d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  dash: <path d="M7 12h10" />,
  grip: (
    <>
      <circle cx="9" cy="6" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="15" cy="6" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="9" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="9" cy="18" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="15" cy="18" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  image: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2.5" />
      <circle cx="9.5" cy="10" r="1.5" />
      <path d="m5 17 5-4.5 3.5 3 2.5-2L20 17" />
    </>
  ),
  link: <path d="m10 13.5 4-4m-7 7-1 1a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0m2-2 1-1a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: (
    <>
      <circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  x: <path d="m6 6 12 12M18 6 6 18" />,
};

function Icon({ name, size = 16, strokeWidth = 2 }: { name: IconName; size?: number; strokeWidth?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

/** ok = verified evidence, pending = awaiting verification, missing = nothing on the day, na = not required (site closed), none = not scheduled. */
type Cell = "ok" | "pending" | "missing" | "na" | "none";

type ApiCell = {
  requirement_id: string;
  site_id: string | null;
  due_date: string;
  status: string;
  occurrence_key: string;
  record_ids: string[];
};
type ApiGap = { occurrence_key: string; requirement_id: string; site_id: string | null; due_date: string };
type ContractLite = { contract_id: string; name: string; reference: string };
type ContractSites = { contract_id: string; name: string; sites: { site_id: string; name: string }[] };

export type Target = { req: number; day: number };

export type EvidenceMappingProps = {
  /** Whose navigation to show. */
  role?: "admin" | "supervisor";
  /** "link" is the focused screen opened from a contract's Missing evidence tab. */
  mode?: "mapping" | "link";
  /** The contract to show; the first active contract when left out. */
  contractId?: string;
  /** The gap (occurrence key) to start on. */
  gapKey?: string;
  /** Where the back arrow goes in link mode. */
  backHref?: string;
};

const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const cellLabel: Record<Cell, string> = {
  ok: "Verified",
  pending: "Awaiting verification",
  missing: "Missing",
  na: "Not required",
  none: "Not scheduled",
};
const status_cell: Record<string, Cell> = { verified: "ok", pending: "pending", missing: "missing", not_required: "na", upcoming: "none" };
const pretty = (text: string): string => {
  const spaced = text.replace(/_/g, " ");
  return spaced[0].toUpperCase() + spaced.slice(1);
};

/** Formats a Date as YYYY-MM-DD in local time. */
const to_iso = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
/** Moves an ISO date by a number of days. */
const add_days = (iso: string, days: number): string => {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(date.getDate() + days);
  return to_iso(date);
};
/** The Monday of the week an ISO date falls in. */
const monday_of = (iso: string): string => {
  const date = new Date(`${iso}T12:00:00`);
  return add_days(iso, -((date.getDay() + 6) % 7));
};
const day_name = (iso: string, style: "long" | "short"): string =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { weekday: style, day: "numeric", month: "short" });

/** Counts a row's covered days. */
function coverage(cells: Cell[]) {
  const required = cells.filter((cell) => cell === "ok" || cell === "pending" || cell === "missing").length;
  const verified = cells.filter((cell) => cell === "ok").length;
  const status = required === 0 ? "none" : verified === required ? "covered" : verified === 0 ? "missing" : "partial";
  return { required, verified, status } as const;
}

function CellGlyph({ state }: { state: Cell }) {
  if (state === "ok") return <Icon name="check" size={16} strokeWidth={2.4} />;
  if (state === "pending") return <Icon name="clock" size={16} strokeWidth={2.2} />;
  if (state === "missing") return <Icon name="x" size={14} strokeWidth={2.6} />;
  if (state === "na") return <Icon name="dash" size={16} />;
  return null;
}

function CoverageBadge({ status }: { status: ReturnType<typeof coverage>["status"] }) {
  if (status === "none") return null;
  const label = status === "covered" ? "Covered" : status === "partial" ? "Partial" : "Missing";
  const tone = status === "covered" ? styles.badgeCovered : status === "partial" ? styles.badgePartial : styles.badgeMissing;
  return (
    <span className={`${styles.badge} ${tone}`}>
      <i />
      {label}
    </span>
  );
}

function StateBadge({ state }: { state: Cell }) {
  const tone =
    state === "ok"
      ? styles.badgeCovered
      : state === "pending"
        ? styles.badgePartial
        : state === "missing"
          ? styles.badgeMissing
          : styles.badgeNeutral;
  return (
    <span className={`${styles.badge} ${tone}`}>
      <i />
      {state === "ok" ? "Covered" : state === "pending" ? "Awaiting" : cellLabel[state]}
    </span>
  );
}

export default function EvidenceMapping({
  role = "supervisor",
  mode = "mapping",
  contractId,
  gapKey,
  backHref = "/admin/contracts",
}: EvidenceMappingProps) {
  const linkMode = mode === "link";
  const act = useAction();
  const [today] = useState(() => to_iso(new Date()));
  const [contractPick, setContractPick] = useState<string | null>(null);
  const [sitePick, setSitePick] = useState<string | null>(null);
  const [weekPick, setWeekPick] = useState<string | null>(null);
  const [selectedPick, setSelectedPick] = useState<Target | null>(null);
  const [pickedRecord, setPickedRecord] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<"contract" | "site" | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropKey, setDropKey] = useState<string | null>(null);
  const [showUnmapped, setShowUnmapped] = useState(false);
  const [exempting, setExempting] = useState(false);
  const [exemptReason, setExemptReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const contractRef = useRef<HTMLDivElement>(null);
  const siteRef = useRef<HTMLDivElement>(null);

  const contracts = useResource<{ contracts: ContractLite[] }>("contracts:active", contractId ? null : "/api/contracts?status=active");
  const contract_id = contractId ?? contractPick ?? contracts.data?.contracts[0]?.contract_id ?? "";
  const detail = useResource<{ contract: ContractSites }>(`contract:${contract_id}`, contract_id ? `/api/contracts/${contract_id}` : null);
  const contract = detail.data?.contract;
  const finder = useResource<{ gaps: ApiGap[] }>(
    `gaps:find:${contract_id}`,
    gapKey && contract_id
      ? `/api/contracts/${contract_id}/gaps?from=${add_days(today, -120)}&to=${add_days(today, 31)}&page_size=200`
      : null,
  );
  const startGap = gapKey ? finder.data?.gaps.find((gap) => gap.occurrence_key === gapKey) : undefined;

  const site_id = sitePick ?? startGap?.site_id ?? contract?.sites[0]?.site_id ?? "";
  const site_name = contract?.sites.find((site) => site.site_id === site_id)?.name ?? "Choose a site";
  const week_start = weekPick ?? monday_of(startGap?.due_date ?? today);
  const week_end = add_days(week_start, 6);
  const dates = DAY_SHORT.map((_, index) => add_days(week_start, index));

  const requirement_list = useResource<{ requirements: ApiRequirementRow[] }>(
    `contract:${contract_id}:requirements`,
    contract_id ? `/api/contracts/${contract_id}/requirements` : null,
  );
  const grid_data = useResource<{ cells: ApiCell[] }>(
    `coverage:${contract_id}:${site_id}:${week_start}`,
    contract_id && site_id
      ? `/api/contracts/${contract_id}/coverage?from=${week_start}&to=${week_end}&site_id=${site_id}&include_cells=true`
      : null,
  );
  const unmapped_data = useResource<{ records: ApiRecord[] }>(
    `evidence:unmapped:${site_id}`,
    site_id ? `/api/evidence?site_id=${site_id}&mapped=false&page_size=50` : null,
  );
  const site_data = useResource<{ site: ApiSiteDetail }>(`site:${site_id}`, site_id ? `/api/sites/${site_id}` : null);
  const loading = (detail.loading && !detail.data) || (grid_data.loading && !grid_data.data);

  const requirements = (requirement_list.data?.requirements ?? []).filter((row) => row.current);
  const records = (unmapped_data.data?.records ?? []).filter((record) => record.state === "pending" || record.state === "verified");
  const records_paging = usePagination(records, site_id ?? "");

  const cell_at = useMemo(() => {
    const map = new Map<string, ApiCell>();
    const rank: Record<string, number> = { missing: 3, pending: 2, verified: 1 };
    for (const cell of grid_data.data?.cells ?? []) {
      const key = `${cell.requirement_id}|${cell.due_date}`;
      const existing = map.get(key);
      if (!existing || (rank[cell.status] ?? 0) > (rank[existing.status] ?? 0)) map.set(key, cell);
    }
    return map;
  }, [grid_data.data]);
  const api_cell = (req: number, day: number): ApiCell | undefined => cell_at.get(`${requirements[req]?.requirement_id}|${dates[day]}`);
  const state_of = (req: number, day: number): Cell => {
    const cell = api_cell(req, day);
    return cell ? (status_cell[cell.status] ?? "none") : "none";
  };
  const rows = requirements.map((_, req) => dates.map((__, day) => state_of(req, day)));

  const startTarget = useMemo<Target>(() => {
    if (startGap) {
      const req = requirements.findIndex((row) => row.requirement_id === startGap.requirement_id);
      const day = dates.indexOf(startGap.due_date);
      if (req >= 0 && day >= 0) return { req, day };
    }
    for (let day = 0; day < 7; day += 1)
      for (let req = 0; req < requirements.length; req += 1) if (state_of(req, day) === "missing") return { req, day };
    return { req: 0, day: Math.max(0, dates.indexOf(today)) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startGap, requirement_list.data, grid_data.data, week_start]);
  const selected = selectedPick ?? startTarget;
  const selectedState: Cell = requirements.length ? (rows[selected.req]?.[selected.day] ?? "none") : "none";
  const selectedCell = requirements.length ? api_cell(selected.req, selected.day) : undefined;
  const selectedRequirement = requirements[selected.req];
  const selectedName = selectedRequirement?.current?.wording ?? "";

  const candidates = useResource<{ candidates: { record_id: string; work_date: string }[] }>(
    `gaps:candidates:${selectedCell?.occurrence_key ?? ""}`,
    selectedState === "missing" && selectedCell
      ? `/api/contracts/${contract_id}/gaps/candidates?occurrence_key=${encodeURIComponent(selectedCell.occurrence_key)}`
      : null,
  );
  const possibleMatch =
    records.find((record) => candidates.data?.candidates?.some((item) => item.record_id === record.record_id)) ??
    records.find((record) => record.work_date === dates[selected.day]);

  const dayDots = dates.map((_, day) => {
    const states = requirements.map((__, req) => rows[req][day]);
    if (states.includes("pending")) return "pending";
    if (states.includes("missing")) return "missing";
    if (states.includes("ok")) return "ok";
    return "none";
  });

  useEffect(() => {
    if (!openMenu) return;
    const menuRef = openMenu === "contract" ? contractRef : siteRef;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && menuRef.current?.contains(target)) return;
      setOpenMenu(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  const refresh = ["contract", "coverage", "gaps", "evidence", "dashboard"];
  const fail = (error: unknown, fallback: string) => setMessage(error instanceof ApiError ? error.message : fallback);

  /** Links a record to a missing cell (the selected one when no target is given). */
  const linkRecord = async (record_id: string, target?: Target) => {
    const where = target ?? selected;
    const cell = api_cell(where.req, where.day);
    if (!cell || cell.status !== "missing") {
      setMessage("Pick a day with missing evidence to link this record to.");
      return;
    }
    setMessage(null);
    try {
      await act({
        method: "POST",
        path: `/api/contracts/${contract_id}/gaps/link-evidence`,
        body: { occurrence_key: cell.occurrence_key, record_id, reason: "Linked from the evidence mapping screen" },
        idempotency_key: new_idempotency_key(),
        invalidate: refresh,
      });
      setSelectedPick(where);
      setPickedRecord(null);
    } catch (error) {
      fail(error, "We couldn't link that record.");
    }
    setDragId(null);
    setDropKey(null);
  };

  /** Asks the site's first operative for the missing evidence. */
  const requestEvidence = async (target: Target) => {
    const cell = api_cell(target.req, target.day);
    const operative = site_data.data?.site.team.find((member) => member.role === "operator");
    if (!cell || !operative) {
      setMessage("This site has no operative to ask.");
      return;
    }
    setMessage(null);
    try {
      await act({
        method: "POST",
        path: `/api/contracts/${contract_id}/gaps/evidence-requests`,
        body: {
          occurrence_key: cell.occurrence_key,
          recipient_user_id: operative.user_id,
          message: `Please record evidence for ${requirements[target.req].current?.wording} on ${day_name(dates[target.day], "long")}.`,
        },
        idempotency_key: new_idempotency_key(),
        invalidate: refresh,
      });
      setMessage(`Request sent to ${operative.full_name}.`);
    } catch (error) {
      fail(error, "We couldn't send the request.");
    }
  };

  /** Marks the selected day as not required, with a reason. */
  const markNotRequired = async () => {
    if (!selectedCell || !exemptReason.trim()) return;
    setMessage(null);
    try {
      await act({
        method: "POST",
        path: `/api/contracts/${contract_id}/gaps/exemptions`,
        body: { occurrence_key: selectedCell.occurrence_key, reason: exemptReason.trim() },
        idempotency_key: new_idempotency_key(),
        invalidate: refresh,
      });
      setExempting(false);
      setExemptReason("");
    } catch (error) {
      fail(error, "We couldn't mark this day as not required.");
    }
  };

  /** The missing day a record would fill: same work date, same week. */
  const suggestion = (record: ApiRecord): Target | null => {
    const day = dates.indexOf(record.work_date);
    if (day < 0) return null;
    const req = requirements.findIndex((_, index) => rows[index][day] === "missing");
    return req >= 0 ? { req, day } : null;
  };

  const routes = siteRoutes(role, site_id);
  const requirementHref = (id: string) => `${routes.siteRequirements}/${id}`;
  const cellKey = (target: Target) => `${target.req}-${target.day}`;
  const week_label = `${new Date(`${week_start}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${new Date(`${week_end}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
  const selectedDate = day_name(dates[selected.day], "long");

  const detailTone =
    selectedState === "ok"
      ? styles.detailOk
      : selectedState === "pending"
        ? styles.detailPending
        : selectedState === "missing"
          ? styles.detailMissing
          : styles.detailNeutral;
  const detailCopy =
    selectedState === "ok"
      ? `Verified evidence recorded for ${site_name} on this day.`
      : selectedState === "pending"
        ? "A linked record is waiting for supervisor verification."
        : selectedState === "missing"
          ? `No verified evidence for ${site_name} on this day.`
          : selectedState === "na"
            ? "Not required for this day."
            : "This requirement isn't scheduled on this day.";

  const mobileCards = requirements
    .map((requirement, req) => ({ requirement, req, state: rows[req][selected.day] }))
    .filter((item) => item.state !== "none" && item.state !== "na");
  const contract_name = contract?.name ?? "";

  return (
    <main className={styles.page}>
      <AdminSidebar role={role} />

      <section className={styles.main}>
        <header className={styles.topbar}>
          <p className={styles.breadcrumb}>
            {linkMode
              ? `Contracts / ${contract_name} / Missing evidence / Link evidence`
              : `Contracts / ${contract_name} / Evidence mapping`}
          </p>
          <GlobalSearch className={styles.globalSearch} icon="/assets/site-detail/search.svg" />
          <NotificationBell />
        </header>

        <div className={styles.content}>
          {loading ? (
            <p role="status" style={{ padding: 24 }}>
              Loading evidence…
            </p>
          ) : (
            <>
              <header className={styles.mobileHeader}>
                <Link
                  className={styles.mobileBack}
                  href={linkMode ? backHref : `/${role}/dashboard`}
                  aria-label={linkMode ? "Back to missing evidence" : "Back to dashboard"}
                >
                  <Icon name="chevron-left" size={20} strokeWidth={1.8} />
                </Link>
                <h1>{linkMode ? "Link evidence" : "Evidence mapping"}</h1>
                <button type="button" aria-label="More options">
                  <Icon name="more" size={20} />
                </button>
              </header>

              <div className={styles.pageHeader}>
                <div className={linkMode ? styles.linkHeading : undefined}>
                  {linkMode ? (
                    <Link className={styles.backButton} href={backHref} aria-label="Back to missing evidence">
                      <Icon name="chevron-left" size={18} strokeWidth={1.8} />
                    </Link>
                  ) : null}
                  <div>
                    <h1>{linkMode ? "Link evidence" : "Evidence mapping"}</h1>
                    <p>
                      {linkMode
                        ? `${selectedDate} · ${selectedName} — pick a record to link, or request one.`
                        : "Link verified evidence to contract requirements and fix gaps before the report goes out."}
                    </p>
                  </div>
                </div>
                <div className={styles.controls}>
                  {!contractId && (contracts.data?.contracts.length ?? 0) > 1 ? (
                    <div className={`${styles.sitePicker} ${styles.contractPicker}`} ref={contractRef}>
                      <button
                        className={styles.siteButton}
                        type="button"
                        aria-label="Contract"
                        aria-haspopup="listbox"
                        aria-expanded={openMenu === "contract"}
                        onClick={() => setOpenMenu((open) => (open === "contract" ? null : "contract"))}
                      >
                        <span className={styles.contractLabel}>
                          <Icon name="contract" size={16} strokeWidth={1.8} />
                          <span>
                            {contracts.data?.contracts.find((item) => item.contract_id === contract_id)?.name ?? "Select contract"}
                          </span>
                        </span>
                        <Icon name="chevron-down" size={14} />
                      </button>
                      {openMenu === "contract" ? (
                        <div className={styles.siteMenu} role="listbox" aria-label="Contract">
                          {contracts.data?.contracts.map((item) => (
                            <button
                              key={item.contract_id}
                              type="button"
                              role="option"
                              aria-selected={item.contract_id === contract_id}
                              onClick={() => {
                                setContractPick(item.contract_id);
                                setSitePick(null);
                                setSelectedPick(null);
                                setOpenMenu(null);
                              }}
                            >
                              {item.name}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                  <div className={styles.sitePicker} ref={siteRef}>
                    <button
                      className={styles.siteButton}
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={openMenu === "site"}
                      onClick={() => setOpenMenu((open) => (open === "site" ? null : "site"))}
                    >
                      <span className={styles.siteLabel}>
                        <Icon name="building" size={16} strokeWidth={1.8} />
                        <span>{site_name}</span>
                      </span>
                      <span className={styles.mobileSiteWeek}>
                        {site_name} · {week_label}
                      </span>
                      <Icon name="chevron-down" size={14} />
                    </button>
                    {openMenu === "site" ? (
                      <div className={styles.siteMenu} role="listbox">
                        {(contract?.sites ?? []).map((option) => (
                          <button
                            key={option.site_id}
                            type="button"
                            role="option"
                            aria-selected={option.site_id === site_id}
                            onClick={() => {
                              setSitePick(option.site_id);
                              setSelectedPick(null);
                              setOpenMenu(null);
                            }}
                          >
                            {option.name}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className={styles.weekStepper}>
                    <button
                      type="button"
                      aria-label="Previous week"
                      onClick={() => {
                        setWeekPick(add_days(week_start, -7));
                        setSelectedPick(null);
                      }}
                    >
                      <Icon name="chevron-left" size={14} />
                    </button>
                    <span>{week_label}</span>
                    <button
                      type="button"
                      aria-label="Next week"
                      disabled={week_end >= today}
                      onClick={() => {
                        setWeekPick(add_days(week_start, 7));
                        setSelectedPick(null);
                      }}
                    >
                      <Icon name="chevron-right" size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {message ? (
                <p role="status" style={{ margin: "0 0 12px", fontSize: 14 }}>
                  {message}
                </p>
              ) : null}

              <div className={styles.dayStrip} role="tablist" aria-label="Day of week">
                {dates.map((date, index) => (
                  <button
                    className={`${styles.dayChip} ${selected.day === index ? styles.dayChipActive : ""}`}
                    key={date}
                    type="button"
                    role="tab"
                    aria-selected={selected.day === index}
                    onClick={() => setSelectedPick({ ...selected, day: index })}
                  >
                    <span>{DAY_SHORT[index]}</span>
                    <strong>{Number(date.slice(8))}</strong>
                    <i className={styles[`dot_${dayDots[index]}`]} />
                  </button>
                ))}
              </div>

              {records.length > 0 ? (
                <div className={styles.unmappedBanner}>
                  <Icon name="link" size={16} />
                  <span>
                    {fmt_count(records.length)} record{records.length === 1 ? "" : "s"} not mapped yet
                  </span>
                  <button type="button" aria-expanded={showUnmapped} onClick={() => setShowUnmapped((open) => !open)}>
                    {showUnmapped ? "Hide" : "Review"}
                  </button>
                </div>
              ) : null}

              <div className={styles.layout}>
                <aside className={`${styles.unmapped} ${showUnmapped ? styles.unmappedOpen : ""}`} aria-label="Not mapped yet">
                  <div className={styles.unmappedHeader}>
                    <h2>Not mapped yet</h2>
                    <span className={styles.countPill}>
                      <i />
                      {fmt_count(records.length)}
                    </span>
                  </div>
                  <p className={styles.unmappedHint}>
                    Recorded as “Other work” or at a site with no matching rule. Drag onto a missing cell, or use Link.
                  </p>
                  {records.length === 0 ? <EmptyBasket compact title="All mapped" copy="Every record is linked to a requirement." /> : null}
                  {records_paging.rows.map((record) => {
                    const target = suggestion(record);
                    return (
                      <article
                        className={`${styles.recordCard} ${dragId === record.record_id ? styles.recordDragging : ""}`}
                        key={record.record_id}
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.effectAllowed = "move";
                          event.dataTransfer.setData("text/plain", record.record_id);
                          setDragId(record.record_id);
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setDropKey(null);
                        }}
                      >
                        <div className={styles.recordTop}>
                          <span className={styles.grip}>
                            <Icon name="grip" size={14} />
                          </span>
                          <span className={styles.recordPhoto}>
                            <FileImg src={record.first_file_url} alt="" />
                          </span>
                          <span className={styles.recordCopy}>
                            <strong>{record.activity_name ?? "Other work"}</strong>
                            <small>
                              {day_name(record.work_date, "short")} · {record.submitter_name ?? "Unknown"} · {fmt_count(record.photo_count)}{" "}
                              photo{record.photo_count === 1 ? "" : "s"}
                            </small>
                          </span>
                        </div>
                        <div className={styles.suggestion}>
                          <Icon name="link" size={14} strokeWidth={1.8} />
                          {target
                            ? `Suggested: ${requirements[target.req].reference} ${requirements[target.req].current?.wording}`
                            : "No gap on this day in the week shown"}
                        </div>
                        <div className={styles.recordActions}>
                          <button
                            className={styles.primaryPill}
                            type="button"
                            disabled={!target}
                            onClick={() => target && run_in_background(linkRecord(record.record_id, target))}
                          >
                            Link
                          </button>
                          <button
                            className={styles.outlinePill}
                            type="button"
                            aria-pressed={pickedRecord === record.record_id}
                            onClick={() => setPickedRecord((current) => (current === record.record_id ? null : record.record_id))}
                          >
                            {pickedRecord === record.record_id ? "Pick a cell…" : "Choose…"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                  {records.length > 0 ? <Pagination state={records_paging} noun="records" /> : null}
                  {records.length === 0 ? <p className={styles.unmappedEmpty}>Everything is mapped.</p> : null}
                </aside>

                <div className={styles.stack}>
                  <section className={styles.matrixCard} aria-label="Coverage matrix">
                    <div className={styles.matrixHeader}>
                      <span>Requirement</span>
                      {dates.map((date, index) => (
                        <span className={`${styles.dayHead} ${index > 4 ? styles.dayHeadMuted : ""}`} key={date}>
                          {DAY_SHORT[index]} {Number(date.slice(8))}
                        </span>
                      ))}
                      <span className={styles.coverageHead}>Coverage</span>
                    </div>
                    {requirements.map((requirement, req) => {
                      const summary = coverage(rows[req]);
                      return (
                        <div className={styles.matrixRow} key={requirement.requirement_id}>
                          <Link className={styles.reqCell} href={requirementHref(requirement.requirement_id)}>
                            <strong>{requirement.current?.wording}</strong>
                            <small>
                              {requirement.reference} · {pretty(requirement.current?.cadence ?? "")}
                            </small>
                          </Link>
                          {rows[req].map((state, day) => {
                            const key = cellKey({ req, day });
                            const isSelected = selected.req === req && selected.day === day;
                            const canDrop = (dragId !== null || pickedRecord !== null) && state === "missing";
                            return (
                              <button
                                className={`${styles.cell} ${styles[`cell_${state}`]} ${isSelected ? styles.cellSelected : ""} ${dropKey === key ? styles.cellDrop : ""}`}
                                key={day}
                                type="button"
                                aria-pressed={isSelected}
                                aria-label={`${requirement.current?.wording}, ${DAY_SHORT[day]} ${Number(dates[day].slice(8))}: ${cellLabel[state]}`}
                                onClick={() => {
                                  setSelectedPick({ req, day });
                                  setExempting(false);
                                  if (pickedRecord && state === "missing") run_in_background(linkRecord(pickedRecord, { req, day }));
                                }}
                                onDragOver={(event) => {
                                  if (canDrop) {
                                    event.preventDefault();
                                    setDropKey(key);
                                  }
                                }}
                                onDragLeave={() => setDropKey((current) => (current === key ? null : current))}
                                onDrop={(event) => {
                                  if (!canDrop) return;
                                  event.preventDefault();
                                  const id = event.dataTransfer.getData("text/plain") || dragId;
                                  if (id) run_in_background(linkRecord(id, { req, day }));
                                }}
                              >
                                <CellGlyph state={state} />
                              </button>
                            );
                          })}
                          <div className={styles.coverageCell}>
                            {summary.required > 0 ? (
                              <>
                                <b>
                                  {fmt_count(summary.verified)}/{fmt_count(summary.required)}
                                </b>
                                <CoverageBadge status={summary.status} />
                              </>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                    {requirements.length === 0 ? (
                      <p className={styles.unmappedEmpty} style={{ padding: 16 }}>
                        This contract has no requirements yet.
                      </p>
                    ) : null}
                    <ul className={styles.legend}>
                      <li>
                        <span className={`${styles.legendBox} ${styles.cell_ok}`}>
                          <Icon name="check" size={12} strokeWidth={2.6} />
                        </span>
                        Verified evidence
                      </li>
                      <li>
                        <span className={`${styles.legendBox} ${styles.cell_pending}`}>
                          <Icon name="clock" size={12} strokeWidth={2.4} />
                        </span>
                        Awaiting verification
                      </li>
                      <li>
                        <span className={`${styles.legendBox} ${styles.legendMissing}`}>
                          <Icon name="x" size={11} strokeWidth={2.8} />
                        </span>
                        Missing
                      </li>
                      <li>
                        <span className={`${styles.legendBox} ${styles.cell_na}`} />
                        Not required
                      </li>
                    </ul>
                  </section>

                  {requirements.length > 0 ? (
                    <section className={`${styles.detailCard} ${detailTone}`} aria-live="polite">
                      <div className={styles.detailHead}>
                        <span className={styles.detailIcon}>
                          <Icon
                            name={
                              selectedState === "ok"
                                ? "check"
                                : selectedState === "pending"
                                  ? "clock"
                                  : selectedState === "missing"
                                    ? "alert"
                                    : "dash"
                            }
                            size={20}
                            strokeWidth={1.8}
                          />
                        </span>
                        <div>
                          <h2>
                            {selectedDate} · {selectedName}
                          </h2>
                          <p>{detailCopy}</p>
                        </div>
                        <StateBadge state={selectedState} />
                      </div>
                      {selectedState === "missing" && possibleMatch ? (
                        <div className={styles.matchBox}>
                          <span className={styles.matchPhoto}>
                            <FileImg src={possibleMatch.first_file_url} alt="" />
                          </span>
                          <div>
                            <strong>Possible match: {possibleMatch.activity_name ?? "Other work"}</strong>
                            <small>
                              {day_name(possibleMatch.work_date, "short")} · {possibleMatch.submitter_name ?? "Unknown"} ·{" "}
                              {fmt_count(possibleMatch.photo_count)} photo{possibleMatch.photo_count === 1 ? "" : "s"}
                            </small>
                          </div>
                          <button
                            className={styles.primaryPill}
                            type="button"
                            onClick={() => run_in_background(linkRecord(possibleMatch.record_id))}
                          >
                            <Icon name="link" size={14} strokeWidth={1.8} />
                            Link to this day
                          </button>
                        </div>
                      ) : null}
                      {selectedState === "missing" ? (
                        <div className={styles.detailActions}>
                          <button className={styles.outlinePill} type="button" onClick={() => run_in_background(requestEvidence(selected))}>
                            <Icon name="message" size={16} strokeWidth={1.8} />
                            Request evidence from operative
                          </button>
                          {exempting ? (
                            <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                              <input
                                aria-label="Reason"
                                placeholder="Why isn't it required?"
                                value={exemptReason}
                                onChange={(event) => setExemptReason(event.target.value)}
                                style={{ height: 36, borderRadius: 8, padding: "0 10px", border: "1px solid #d0d5dd" }}
                              />
                              <button
                                className={styles.primaryPill}
                                type="button"
                                disabled={!exemptReason.trim()}
                                onClick={() => run_in_background(markNotRequired())}
                              >
                                Confirm
                              </button>
                            </span>
                          ) : (
                            <button className={styles.textAction} type="button" onClick={() => setExempting(true)}>
                              Mark not required…
                            </button>
                          )}
                        </div>
                      ) : null}
                    </section>
                  ) : null}
                </div>
              </div>

              <section className={styles.dayList} aria-label={`Requirements for ${selectedDate}`}>
                <h2>{selectedDate}</h2>
                {mobileCards.map(({ requirement, req, state }) => {
                  const match = state === "missing" ? records.find((record) => record.work_date === dates[selected.day]) : undefined;
                  const target = { req, day: selected.day };
                  return (
                    <article className={styles.dayCard} key={requirement.requirement_id}>
                      <div className={styles.dayCardHead}>
                        <Link className={styles.dayCardLink} href={requirementHref(requirement.requirement_id)}>
                          {requirement.current?.wording}
                        </Link>
                        <StateBadge state={state} />
                      </div>
                      {state === "missing" && match ? (
                        <div className={styles.mobileMatch}>
                          <span className={styles.matchPhoto}>
                            <Icon name="image" size={18} strokeWidth={1.6} />
                          </span>
                          <span>Possible match: {match.activity_name ?? "Other work"}</span>
                        </div>
                      ) : null}
                      {state === "missing" ? (
                        <div className={styles.mobileActions}>
                          <button
                            className={styles.primaryPill}
                            type="button"
                            disabled={!match}
                            onClick={() => match && run_in_background(linkRecord(match.record_id, target))}
                          >
                            <Icon name="link" size={14} strokeWidth={1.8} />
                            Link
                          </button>
                          <button className={styles.outlinePill} type="button" onClick={() => run_in_background(requestEvidence(target))}>
                            Request
                          </button>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
                {mobileCards.length === 0 ? <p className={styles.unmappedEmpty}>Nothing is required on this day.</p> : null}
              </section>
            </>
          )}
        </div>
      </section>

      <MobileFooter role={role} />
    </main>
  );
}
