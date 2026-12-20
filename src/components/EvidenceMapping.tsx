/* eslint-disable @next/next/no-img-element -- local dashboard assets are used for evidence thumbnails and icons. */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import styles from "./EvidenceMapping.module.css";

type IconName = "alert" | "building" | "check" | "chevron-down" | "chevron-left" | "chevron-right" | "clock" | "dash" | "grip" | "image" | "link" | "message" | "more" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  building: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  "chevron-right": <path d="m9 6 6 6-6 6" />,
  clock: <path d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
  dash: <path d="M7 12h10" />,
  grip: <><circle cx="9" cy="6" r="1.4" fill="currentColor" stroke="none" /><circle cx="15" cy="6" r="1.4" fill="currentColor" stroke="none" /><circle cx="9" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="15" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="9" cy="18" r="1.4" fill="currentColor" stroke="none" /><circle cx="15" cy="18" r="1.4" fill="currentColor" stroke="none" /></>,
  image: <><rect x="4" y="5" width="16" height="14" rx="2.5" /><circle cx="9.5" cy="10" r="1.5" /><path d="m5 17 5-4.5 3.5 3 2.5-2L20 17" /></>,
  link: <path d="m10 13.5 4-4m-7 7-1 1a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0m2-2 1-1a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <><circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" /></>,
  x: <path d="m6 6 12 12M18 6 6 18" />,
};

function Icon({ name, size = 16, strokeWidth = 2 }: { name: IconName; size?: number; strokeWidth?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

/** ok = verified evidence, pending = awaiting verification, missing = nothing on the day, na = not required (site closed), none = not scheduled. */
type Cell = "ok" | "pending" | "missing" | "na" | "none";

const days = [
  { short: "Mon", num: 1, long: "Monday 1 Dec", label: "Mon 1" },
  { short: "Tue", num: 2, long: "Tuesday 2 Dec", label: "Tue 2" },
  { short: "Wed", num: 3, long: "Wednesday 3 Dec", label: "Wed 3" },
  { short: "Thu", num: 4, long: "Thursday 4 Dec", label: "Thu 4" },
  { short: "Fri", num: 5, long: "Friday 5 Dec", label: "Fri 5" },
  { short: "Sat", num: 6, long: "Saturday 6 Dec", label: "Sat 6" },
  { short: "Sun", num: 7, long: "Sunday 7 Dec", label: "Sun 7" },
] as const;

const requirements: Array<{ code: string; name: string; schedule: string; cells: Cell[] }> = [
  { code: "2.1", name: "Daily washroom inspection", schedule: "Daily, Mon–Fri", cells: ["ok", "ok", "missing", "ok", "pending", "na", "na"] },
  { code: "2.2", name: "Daily floor cleaning", schedule: "Daily, Mon–Fri", cells: ["ok", "ok", "ok", "ok", "ok", "na", "na"] },
  { code: "2.3", name: "Daily waste removal", schedule: "Daily, Mon–Fri", cells: ["ok", "ok", "ok", "ok", "ok", "na", "na"] },
  { code: "2.4", name: "Kitchen wipe-down", schedule: "Daily, Mon–Fri", cells: ["ok", "ok", "ok", "ok", "missing", "na", "na"] },
  { code: "3.1", name: "Weekly deep clean — kitchens", schedule: "Weekly", cells: ["none", "none", "none", "none", "missing", "none", "none"] },
  { code: "3.2", name: "Monthly window cleaning", schedule: "Monthly", cells: ["none", "none", "none", "ok", "none", "none", "none"] },
  { code: "4.1", name: "Issues resolved < 24h", schedule: "Per issue", cells: ["ok", "ok", "ok", "ok", "ok", "na", "na"] },
];

export type Target = { req: number; day: number };

/** Finds the matrix cell for a requirement code (e.g. "2.1") and a day of the month in the week shown (1–7 Dec). */
export function evidenceMappingTarget(requirement_code: string, day_of_month: number): Target | null {
  const req = requirements.findIndex((requirement) => requirement.code === requirement_code);
  const day = days.findIndex((item) => item.num === day_of_month);
  return req >= 0 && day >= 0 ? { req, day } : null;
}

export type EvidenceMappingProps = {
  /** Whose navigation to show. */
  role?: "admin" | "supervisor";
  /** "link" is the focused screen opened from a contract's Missing evidence tab. */
  mode?: "mapping" | "link";
  /** The gap to start on. */
  initial?: Target;
  /** Where the back arrow goes in link mode. */
  backHref?: string;
};

const unmappedRecords: Array<{ id: string; title: string; meta: string; mobileMeta: string; suggestion: string; matchLabel: string; photoSrc: string; target: Target }> = [
  { id: "kitchen", title: "Kitchen deep clean — L6", meta: "Fri 5 Dec · 16:20 · Grace K. · 6 photos", mobileMeta: "Kitchen deep clean · 16:20", suggestion: "Suggested: 3.1 Weekly deep clean", matchLabel: "Kitchen deep clean — L6", photoSrc: "/assets/dashboard/review-lobby.png", target: { req: 4, day: 4 } },
  { id: "washroom", title: "Washroom spot check — L2", meta: "Wed 3 Dec · 14:05 · Marcus R. · 2 photos", mobileMeta: "spot check L2 · 14:05", suggestion: "Suggested: 2.1 Daily washroom inspection", matchLabel: "Washroom spot check — L2", photoSrc: "/assets/dashboard/review-washroom.png", target: { req: 0, day: 2 } },
  { id: "glass", title: "Glass partitions polished", meta: "Thu 4 Dec · 11:30 · Grace K. · 3 photos", mobileMeta: "Glass partitions · 11:30", suggestion: "Suggested: 3.2 Monthly window cleaning", matchLabel: "Glass partitions polished", photoSrc: "/assets/dashboard/review-lobby.png", target: { req: 5, day: 3 } },
];

const sites = ["Canary Wharf Tower", "One Riverside", "Kingsway Offices", "Elm Court Housing"];
const weeks = ["24 – 30 Nov 2025", "1 – 7 Dec 2025"];
const CURRENT_WEEK = 1;

const requirementHref = (code: string) => `/supervisor/sites/canary-wharf-tower/requirements/${code.replace(".", "-")}`;

const cellLabel: Record<Cell, string> = { ok: "Verified", pending: "Awaiting verification", missing: "Missing", na: "Not required", none: "Not scheduled" };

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
  return <span className={`${styles.badge} ${tone}`}><i />{label}</span>;
}

function StateBadge({ state }: { state: Cell }) {
  const tone = state === "ok" ? styles.badgeCovered : state === "pending" ? styles.badgePartial : state === "missing" ? styles.badgeMissing : styles.badgeNeutral;
  return <span className={`${styles.badge} ${tone}`}><i />{state === "ok" ? "Covered" : state === "pending" ? "Awaiting" : cellLabel[state]}</span>;
}

export default function EvidenceMapping({ role = "supervisor", mode = "mapping", initial = { req: 0, day: 2 }, backHref = "/admin/contracts" }: EvidenceMappingProps) {
  const linkMode = mode === "link";
  const loading = useDemoLoading();
  const [rows, setRows] = useState(() => requirements.map((requirement) => requirement.cells));
  const [records, setRecords] = useState(unmappedRecords);
  const [selected, setSelected] = useState<Target>(initial);
  const [requested, setRequested] = useState<string[]>([]);
  const [site, setSite] = useState(sites[0]);
  const [siteOpen, setSiteOpen] = useState(false);
  const [week, setWeek] = useState(CURRENT_WEEK);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropKey, setDropKey] = useState<string | null>(null);
  const [showUnmapped, setShowUnmapped] = useState(false);
  const siteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!siteOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && siteRef.current?.contains(target)) return;
      setSiteOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSiteOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [siteOpen]);

  const cellKey = (target: Target) => `${target.req}-${target.day}`;
  const selectedState = rows[selected.req][selected.day];
  const selectedRequirement = requirements[selected.req];
  const possibleMatch = records.find((record) => record.target.req === selected.req && record.target.day === selected.day);

  const dayDots = useMemo(() => days.map((_, day) => {
    const states = rows.map((cells) => cells[day]);
    if (states.includes("pending")) return "pending";
    if (states.includes("missing")) return "missing";
    if (states.includes("ok")) return "ok";
    return "none";
  }), [rows]);

  const setCell = (target: Target, state: Cell) => setRows((current) => current.map((cells, req) => (req === target.req ? cells.map((cell, day) => (day === target.day ? state : cell)) : cells)));

  const linkRecord = (recordId: string, target?: Target) => {
    const record = records.find((item) => item.id === recordId);
    if (!record) return;
    const destination = target ?? record.target;
    const current = rows[destination.req][destination.day];
    if (current === "missing" || current === "none") setCell(destination, "pending");
    setRecords((items) => items.filter((item) => item.id !== recordId));
    setSelected(destination);
    setDragId(null);
    setDropKey(null);
  };

  const requestKey = cellKey(selected);
  const isRequested = requested.includes(requestKey);
  const requestEvidence = (target: Target) => setRequested((current) => (current.includes(cellKey(target)) ? current : [...current, cellKey(target)]));

  const detailTone = selectedState === "ok" ? styles.detailOk : selectedState === "pending" ? styles.detailPending : selectedState === "missing" ? styles.detailMissing : styles.detailNeutral;
  const detailCopy = selectedState === "ok" ? `Verified evidence recorded for ${site} on this day.`
    : selectedState === "pending" ? "A linked record is waiting for supervisor verification."
    : selectedState === "missing" ? `No verified evidence for ${site} on this day.`
    : selectedState === "na" ? "Not required — the site is closed on this day."
    : "This requirement isn't scheduled on this day.";

  const mobileCards = requirements.map((requirement, req) => ({ requirement, req, state: rows[req][selected.day] })).filter((item) => item.state !== "none" && item.state !== "na");

  return <main className={styles.page}>
    <AdminSidebar role={role} />

    <section className={styles.main}>
      <header className={styles.topbar}><p className={styles.breadcrumb}>{linkMode ? "Contracts / Office cleaning 2025–27 / Missing evidence / Link evidence" : "Contracts / Office cleaning 2025–27 / Evidence mapping"}</p><label className={styles.globalSearch}><img src="/assets/site-detail/search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={styles.notification} type="button" aria-label="Notifications"><img src="/assets/site-detail/bell.svg" alt="" /></button></header>

      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="evidence" /> : <>
          <header className={styles.mobileHeader}>
            <Link className={styles.mobileBack} href={linkMode ? backHref : "/supervisor/dashboard"} aria-label={linkMode ? "Back to missing evidence" : "Back to dashboard"}><Icon name="chevron-left" size={20} strokeWidth={1.8} /></Link>
            <h1>{linkMode ? "Link evidence" : "Evidence mapping"}</h1>
            <button type="button" aria-label="More options"><Icon name="more" size={20} /></button>
          </header>

          <div className={styles.pageHeader}>
            <div className={linkMode ? styles.linkHeading : undefined}>
              {linkMode ? <Link className={styles.backButton} href={backHref} aria-label="Back to missing evidence"><Icon name="chevron-left" size={18} strokeWidth={1.8} /></Link> : null}
              <div>
                <h1>{linkMode ? "Link evidence" : "Evidence mapping"}</h1>
                <p>{linkMode ? `${days[initial.day].label.replace(/^(\w+) (\d+)$/, "$1 $2 Dec")} · ${requirements[initial.req].name} — pick a record to link, or request one.` : "Link verified evidence to contract requirements and fix gaps before the report goes out."}</p>
              </div>
            </div>
            <div className={styles.controls}>
              <div className={styles.sitePicker} ref={siteRef}>
                <button className={styles.siteButton} type="button" aria-haspopup="listbox" aria-expanded={siteOpen} onClick={() => setSiteOpen((open) => !open)}>
                  <span className={styles.siteLabel}><Icon name="building" size={16} strokeWidth={1.8} /><span>{site}</span></span>
                  <span className={styles.mobileSiteWeek}>{site.replace(/ (Tower|Offices|Housing)$/, "")} · {weeks[week].replace(" 2025", "").replace(" – ", "–")}</span>
                  <Icon name="chevron-down" size={14} />
                </button>
                {siteOpen ? <div className={styles.siteMenu} role="listbox">{sites.map((option) => <button key={option} type="button" role="option" aria-selected={option === site} onClick={() => { setSite(option); setSiteOpen(false); }}>{option}</button>)}</div> : null}
              </div>
              <div className={styles.weekStepper}>
                <button type="button" aria-label="Previous week" disabled={week === 0} onClick={() => setWeek((value) => Math.max(0, value - 1))}><Icon name="chevron-left" size={14} /></button>
                <span>{weeks[week]}</span>
                <button type="button" aria-label="Next week" disabled={week === weeks.length - 1} onClick={() => setWeek((value) => Math.min(weeks.length - 1, value + 1))}><Icon name="chevron-right" size={14} /></button>
              </div>
            </div>
          </div>

          <div className={styles.dayStrip} role="tablist" aria-label="Day of week">
            {days.map((day, index) => <button className={`${styles.dayChip} ${selected.day === index ? styles.dayChipActive : ""}`} key={day.short} type="button" role="tab" aria-selected={selected.day === index} onClick={() => setSelected((current) => ({ ...current, day: index }))}><span>{day.short}</span><strong>{day.num}</strong><i className={styles[`dot_${dayDots[index]}`]} /></button>)}
          </div>

          {records.length > 0 ? <div className={styles.unmappedBanner}><Icon name="link" size={16} /><span>{records.length} record{records.length === 1 ? "" : "s"} not mapped yet</span><button type="button" aria-expanded={showUnmapped} onClick={() => setShowUnmapped((open) => !open)}>{showUnmapped ? "Hide" : "Review"}</button></div> : null}

          <div className={styles.layout}>
            <aside className={`${styles.unmapped} ${showUnmapped ? styles.unmappedOpen : ""}`} aria-label="Not mapped yet">
              <div className={styles.unmappedHeader}><h2>Not mapped yet</h2><span className={styles.countPill}><i />{records.length}</span></div>
              <p className={styles.unmappedHint}>Recorded as “Other work” or at a site with no matching rule. Drag onto a cell or use Link.</p>
              {records.map((record) => <article className={`${styles.recordCard} ${dragId === record.id ? styles.recordDragging : ""}`} key={record.id} draggable onDragStart={(event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", record.id); setDragId(record.id); }} onDragEnd={() => { setDragId(null); setDropKey(null); }}>
                <div className={styles.recordTop}>
                  <span className={styles.grip}><Icon name="grip" size={14} /></span>
                  <span className={styles.recordPhoto}><img src={record.photoSrc} alt="" /></span>
                  <span className={styles.recordCopy}><strong>{record.title}</strong><small>{record.meta}</small></span>
                </div>
                <div className={styles.suggestion}><Icon name="link" size={14} strokeWidth={1.8} />{record.suggestion}</div>
                <div className={styles.recordActions}><button className={styles.primaryPill} type="button" onClick={() => linkRecord(record.id)}>Link</button><button className={styles.outlinePill} type="button">Choose…</button></div>
              </article>)}
              {records.length === 0 ? <p className={styles.unmappedEmpty}>Everything is mapped.</p> : null}
            </aside>

            <div className={styles.stack}>
              <section className={styles.matrixCard} aria-label="Coverage matrix">
                <div className={styles.matrixHeader}>
                  <span>Requirement</span>
                  {days.map((day) => <span className={`${styles.dayHead} ${day.short === "Sat" || day.short === "Sun" ? styles.dayHeadMuted : ""}`} key={day.short}>{day.label}</span>)}
                  <span className={styles.coverageHead}>Coverage</span>
                </div>
                {requirements.map((requirement, req) => {
                  const summary = coverage(rows[req]);
                  return <div className={styles.matrixRow} key={requirement.code}>
                    <Link className={styles.reqCell} href={requirementHref(requirement.code)}><strong>{requirement.name}</strong><small>{requirement.code} · {requirement.schedule}</small></Link>
                    {rows[req].map((state, day) => {
                      const key = cellKey({ req, day });
                      const isSelected = selected.req === req && selected.day === day;
                      const canDrop = dragId !== null && (state === "missing" || state === "none");
                      return <button className={`${styles.cell} ${styles[`cell_${state}`]} ${isSelected ? styles.cellSelected : ""} ${dropKey === key ? styles.cellDrop : ""}`} key={day} type="button" aria-pressed={isSelected} aria-label={`${requirement.name}, ${days[day].label}: ${cellLabel[state]}`} onClick={() => setSelected({ req, day })} onDragOver={(event) => { if (canDrop) { event.preventDefault(); setDropKey(key); } }} onDragLeave={() => setDropKey((current) => (current === key ? null : current))} onDrop={(event) => { if (!canDrop) return; event.preventDefault(); const id = event.dataTransfer.getData("text/plain") || dragId; if (id) linkRecord(id, { req, day }); }}><CellGlyph state={state} /></button>;
                    })}
                    <div className={styles.coverageCell}>{summary.required > 0 ? <><b>{summary.verified}/{summary.required}</b><CoverageBadge status={summary.status} /></> : null}</div>
                  </div>;
                })}
                <ul className={styles.legend}>
                  <li><span className={`${styles.legendBox} ${styles.cell_ok}`}><Icon name="check" size={12} strokeWidth={2.6} /></span>Verified evidence</li>
                  <li><span className={`${styles.legendBox} ${styles.cell_pending}`}><Icon name="clock" size={12} strokeWidth={2.4} /></span>Awaiting verification</li>
                  <li><span className={`${styles.legendBox} ${styles.legendMissing}`}><Icon name="x" size={11} strokeWidth={2.8} /></span>Missing</li>
                  <li><span className={`${styles.legendBox} ${styles.cell_na}`} />Not required (site closed)</li>
                </ul>
              </section>

              <section className={`${styles.detailCard} ${detailTone}`} aria-live="polite">
                <div className={styles.detailHead}>
                  <span className={styles.detailIcon}><Icon name={selectedState === "ok" ? "check" : selectedState === "pending" ? "clock" : selectedState === "missing" ? "alert" : "dash"} size={20} strokeWidth={1.8} /></span>
                  <div><h2>{days[selected.day].label.replace(/^(\w+) (\d+)$/, "$1 $2 Dec")} · {selectedRequirement.name}</h2><p>{detailCopy}</p></div>
                  <StateBadge state={selectedState} />
                </div>
                {selectedState === "missing" && possibleMatch ? <div className={styles.matchBox}>
                  <span className={styles.matchPhoto}><img src={possibleMatch.photoSrc} alt="" /></span>
                  <div><strong>Possible match: {possibleMatch.matchLabel}</strong><small>{possibleMatch.meta.split(" · ").slice(0, 3).join(" · ")} · recorded as “Other work”</small></div>
                  <button className={styles.primaryPill} type="button" onClick={() => linkRecord(possibleMatch.id, selected)}><Icon name="link" size={14} strokeWidth={1.8} />Link to this day</button>
                </div> : null}
                {selectedState === "missing" ? <div className={styles.detailActions}>
                  <button className={styles.outlinePill} type="button" disabled={isRequested} onClick={() => requestEvidence(selected)}><Icon name={isRequested ? "check" : "message"} size={16} strokeWidth={1.8} />{isRequested ? "Evidence requested" : "Request evidence from operative"}</button>
                  <button className={styles.textAction} type="button" onClick={() => setCell(selected, "na")}>Mark not required…</button>
                </div> : null}
              </section>
            </div>
          </div>

          <section className={styles.dayList} aria-label={`Requirements for ${days[selected.day].long}`}>
            <h2>{days[selected.day].long}</h2>
            {mobileCards.map(({ requirement, req, state }) => {
              const match = records.find((record) => record.target.req === req && record.target.day === selected.day);
              const target = { req, day: selected.day };
              const asked = requested.includes(cellKey(target));
              return <article className={styles.dayCard} key={requirement.code}>
                <div className={styles.dayCardHead}><Link className={styles.dayCardLink} href={requirementHref(requirement.code)}>{requirement.name}</Link><StateBadge state={state} /></div>
                {state === "missing" && match ? <div className={styles.mobileMatch}><span className={styles.matchPhoto}><Icon name="image" size={18} strokeWidth={1.6} /></span><span>Possible match: {match.mobileMeta}</span></div> : null}
                {state === "missing" ? <div className={styles.mobileActions}>
                  <button className={styles.primaryPill} type="button" disabled={!match} onClick={() => match && linkRecord(match.id, target)}><Icon name="link" size={14} strokeWidth={1.8} />Link</button>
                  <button className={styles.outlinePill} type="button" disabled={asked} onClick={() => requestEvidence(target)}>{asked ? "Requested" : "Request"}</button>
                </div> : null}
              </article>;
            })}
            {mobileCards.length === 0 ? <p className={styles.unmappedEmpty}>Nothing is required on this day.</p> : null}
          </section>
        </>}
      </div>
    </section>

    <MobileFooter role={role} />
  </main>;
}
