"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type MouseEvent, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { CheckText } from "@/components/CheckText";
import { MobileFooter } from "@/components/MobileFooter";
import { time_label, type ApiRecord } from "@/lib/work_types";
import { FileImg } from "@/components/FilePhoto";
import { useResource } from "@/store/useResource";
import shell from "@/app/admin/dashboard/page.module.css";
import { useSiteRoutes, type SiteRole } from "./siteRoutes";
import type { ApiRequirementVersion, ApiTotals } from "./siteTypes";
import { useSiteInfo } from "./useSiteInfo";
import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import styles from "./SiteRequirementDetails.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";

type IconName = "alert" | "checklist" | "image" | "edit" | "chevron-left" | "more";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  checklist: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  image: <path d="M4 5h16v14H4V5Zm2 11 3-3 2 2 3-4 4 5M9 9h.01" />,
  edit: <path d="m4 17 9-9 4 4-9 9H4v-4Zm8-8 2-2a2.8 2.8 0 1 1 4 4l-2 2" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  more: (
    <>
      <circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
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

type DayStatus = "verified" | "pending" | "missing" | "closed" | "empty";
type Cell = {
  requirement_id: string;
  site_id: string | null;
  due_date: string;
  status: "verified" | "pending" | "missing" | "not_required" | "upcoming";
  record_ids: string[];
};
type Coverage = { totals: ApiTotals; cells?: Cell[] };
type RequirementDetail = { requirement_id: string; contract_id: string; reference: string; current: ApiRequirementVersion | null };

const day_of = (cell: Cell): DayStatus => (cell.status === "not_required" ? "closed" : cell.status === "upcoming" ? "empty" : cell.status);
const tone_of = (status: Cell["status"]): "pending" | "verified" | "missing" =>
  status === "verified" ? "verified" : status === "missing" ? "missing" : "pending";
const status_text: Record<Cell["status"], string> = {
  verified: "Verified",
  pending: "Pending",
  missing: "Missing",
  not_required: "Not required",
  upcoming: "Upcoming",
};
const pretty = (text: string): string => {
  const spaced = text.replace(/_/g, " ");
  return spaced[0].toUpperCase() + spaced.slice(1);
};
const iso = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const initials_of = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** The record's first photo; the picture icon only shows when the record has no photo to show. */
function PhotoThumb({ src }: { src: string | null }) {
  if (src) return <FileImg className={`${styles.photoThumb} ${styles.photoThumbImage}`} src={src} alt="" />;
  return (
    <span className={styles.photoThumb}>
      <Icon name="image" size={22} />
    </span>
  );
}

function PersonAvatar({ initials }: { initials: string }) {
  return initials ? <span className={styles.personAvatar}>{initials}</span> : null;
}

function StatusBadge({ label, tone }: { label: string; tone: "pending" | "verified" | "missing" }) {
  return (
    <span className={`${styles.statusBadge} ${styles[`status${tone[0].toUpperCase()}${tone.slice(1)}`]}`}>
      <i />
      {label}
    </span>
  );
}

function RequirementDetails({ role }: { role: SiteRole }) {
  const { site_id, routes } = useSiteRoutes(role);
  const params = useParams<{ requirementId: string }>();
  const info = useSiteInfo(site_id);
  const requirement = useResource<{ requirement: RequirementDetail }>(
    `requirement:${params.requirementId}`,
    `/api/requirements/${params.requirementId}`,
  );
  const detail = requirement.data?.requirement ?? null;
  const contract = useResource<{ contract: { name: string; reference: string } }>(
    `contract:${detail?.contract_id}:head`,
    detail ? `/api/contracts/${detail.contract_id}` : null,
  );
  const [window_dates] = useState(() => {
    const today = new Date();
    return {
      today,
      from: iso(new Date(today.getFullYear(), today.getMonth(), 1)),
      to: iso(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
      month: new Intl.DateTimeFormat("en-GB", { month: "long" }).format(today),
      first_column: ((new Date(today.getFullYear(), today.getMonth(), 1).getDay() + 6) % 7) + 1,
      days: new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(),
    };
  });
  const coverage = useResource<Coverage>(
    `requirement:${params.requirementId}:coverage:${site_id}`,
    detail && site_id
      ? `/api/contracts/${detail.contract_id}/coverage?from=${window_dates.from}&to=${window_dates.to}&site_id=${site_id}&include_cells=true`
      : null,
  );
  const evidence = useResource<{ records: ApiRecord[] }>(
    `site:${site_id}:evidence-all`,
    site_id ? `/api/evidence?site_id=${site_id}&page_size=100` : null,
  );
  const [selectedDay, setSelectedDay] = useState(window_dates.today.getDate());
  const router = useRouter();
  const goBack = (event: MouseEvent<HTMLAnchorElement>) => {
    if (window.history.length <= 1) return;
    event.preventDefault();
    router.back();
  };

  const cells = (coverage.data?.cells ?? []).filter((cell) => cell.requirement_id === params.requirementId);
  const by_day = new Map(cells.map((cell) => [Number(cell.due_date.slice(8, 10)), cell]));
  const calendarDays = Array.from({ length: window_dates.days }, (_, index) => ({
    day: index + 1,
    status: by_day.get(index + 1) ? day_of(by_day.get(index + 1)!) : "empty",
  }));
  const totals = {
    verified: cells.filter((c) => c.status === "verified").length,
    pending: cells.filter((c) => c.status === "pending").length,
    missing: cells.filter((c) => c.status === "missing").length,
  };
  const required = totals.verified + totals.pending + totals.missing;
  const overall: "covered" | "partial" | "missing" =
    required === 0 || totals.verified >= required ? "covered" : totals.verified === 0 ? "missing" : "partial";
  const records = new Map((evidence.data?.records ?? []).map((record) => [record.record_id, record]));
  const week_cells = cells
    .filter(
      (cell) =>
        cell.status !== "upcoming" &&
        cell.status !== "not_required" &&
        Number(cell.due_date.slice(8, 10)) > window_dates.today.getDate() - 7 &&
        Number(cell.due_date.slice(8, 10)) <= window_dates.today.getDate(),
    )
    .reverse();
  const linkedEvidence = week_cells.map((cell) => {
    const record = records.get(cell.record_ids[0] ?? "");
    const date = new Date(`${cell.due_date}T12:00:00`);
    const person = record?.submitter_name ?? "—";
    return {
      day: new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(date),
      record_id: record?.record_id ?? "",
      photo_url: record?.first_file_url ?? null,
      id: record ? `EV-${record.record_id.slice(0, 6).toUpperCase()}` : "",
      detail: record ? `${fmt_count(record.photo_count)} photo${record.photo_count === 1 ? "" : "s"}` : "",
      mobileDetail: record ? `${person} · ${time_label(record.submitted_at)}` : "Nothing recorded",
      initials: record ? initials_of(person) : "",
      person,
      time: record ? time_label(record.submitted_at) : "—",
      verifiedBy: "—",
      status: status_text[cell.status],
      tone: tone_of(cell.status),
    };
  });
  const paging = usePagination(linkedEvidence, site_id ?? "");
  const current = detail?.current ?? null;

  return (
    <div className={styles.detailsView}>
      <header className={styles.detailsHeader}>
        <div className={styles.mobileRequirementHeader}>
          <Link className={styles.mobileBack} href={routes.siteRequirements} aria-label="Back to contract requirements" onClick={goBack}>
            <Icon name="chevron-left" size={20} />
          </Link>
          <strong>Requirement {detail?.reference}</strong>
          <span aria-hidden="true" />
        </div>
        <div className={styles.detailsIdentity}>
          <Link className={styles.backButton} href={routes.siteRequirements} aria-label="Back" onClick={goBack}>
            <Icon name="chevron-left" size={20} />
          </Link>
          <span className={styles.requirementIcon}>
            <Icon name="checklist" size={26} />
          </span>
          <div>
            <div className={styles.detailsTitleRow}>
              <h1>{current?.wording ?? ""}</h1>
              <span className={styles.partialBadge}>
                <i />
                {overall === "covered" ? "Covered" : overall === "missing" ? "Missing" : "Partial"}
              </span>
            </div>
            <p>
              Ref {detail?.reference} · {contract.data?.contract.name ?? ""} · {current ? pretty(current.cadence) : ""} ·{" "}
              {(current?.proof_types ?? []).map(pretty).join(" + ")}
            </p>
            <div className={styles.mobileRequirementMeta}>
              <span className={styles.partialBadge}>
                <i />
                {overall === "covered" ? "Covered" : overall === "missing" ? "Missing" : "Partial"}
              </span>
              {current ? (
                <span>
                  <i />
                  {pretty(current.cadence)}
                </span>
              ) : null}
            </div>
          </div>
        </div>
        {role === "admin" && detail ? (
          <Link className={styles.editRequirement} href={`/admin/contracts/${detail.contract_id}`}>
            <Icon name="edit" size={18} />
            Edit requirement
          </Link>
        ) : null}
      </header>

      <section className={styles.coverageCard} aria-label={`${window_dates.month} coverage`}>
        <div className={styles.coverageHeader}>
          <div>
            <h2>{window_dates.month} coverage</h2>
            <p>
              Required so far: {fmt_count(required)} · {info.name}
            </p>
          </div>
          <span>
            {fmt_count(totals.verified)} verified · {fmt_count(totals.pending)} pending · {fmt_count(totals.missing)} missing
          </span>
        </div>
        <div className={styles.weekdays} aria-hidden="true">
          <span>M</span>
          <span>T</span>
          <span>W</span>
          <span>T</span>
          <span>F</span>
          <span>S</span>
          <span>S</span>
        </div>
        <div className={styles.calendar} aria-label={`${window_dates.month} coverage calendar`}>
          {calendarDays.map(({ day, status }) => (
            <button
              className={`${styles.calendarDay} ${styles[`calendar${status[0].toUpperCase()}${status.slice(1)}`] ?? ""} ${selectedDay === day ? styles.calendarSelected : ""} ${day === 1 ? styles[`weekdayStart${window_dates.first_column}`] : ""}`}
              type="button"
              key={day}
              aria-label={`${window_dates.month} ${day}, ${status}`}
              onClick={() => setSelectedDay(day)}
            >
              <span />
              <small>{day}</small>
            </button>
          ))}
        </div>
      </section>

      <div className={styles.detailColumns}>
        <section className={styles.linkedCard} aria-label="Linked evidence">
          <div className={styles.cardHeader}>
            <div>
              <h2>Linked evidence</h2>
              <p>This week · {info.name}</p>
            </div>
            <div className={styles.siteTabs}>
              <button className={styles.siteTabActive} type="button">
                {info.name}
              </button>
            </div>
          </div>
          <div className={styles.evidenceTable} role="table" aria-label="Linked evidence for this requirement">
            {linkedEvidence.length > 0 ? (
              <div className={styles.evidenceTableHeader} role="row">
                <span>Day</span>
                <span>Evidence</span>
                <span>Recorded by</span>
                <span>Time</span>
                <span>Verified by</span>
                <span>Status</span>
              </div>
            ) : null}
            {paging.rows.map((item) => (
              <div className={styles.evidenceRow} role="row" key={item.day}>
                <span className={styles.dayCell}>{item.day}</span>
                {item.id ? (
                  <Link className={styles.evidenceCell} href={routes.evidenceRecord(item.record_id)}>
                    <span className={styles.evidenceInner}>
                      <PhotoThumb src={item.photo_url} />
                      <span>
                        <strong>{item.id}</strong>
                        <small>{item.detail}</small>
                      </span>
                    </span>
                  </Link>
                ) : (
                  <span className={styles.emptyEvidence}>
                    <strong>Nothing</strong>
                  </span>
                )}
                <span className={styles.recordedCell}>
                  <PersonAvatar initials={item.initials} />
                  <span>{item.person}</span>
                </span>
                <span>{item.time}</span>
                <span>{item.verifiedBy}</span>
                <span>
                  <StatusBadge label={item.status} tone={item.tone} />
                </span>
              </div>
            ))}
            {linkedEvidence.length > 0 ? <Pagination state={paging} noun="days" /> : null}
            {linkedEvidence.length === 0 ? (
              <EmptyBasket compact title="Nothing was due" copy="No evidence was due in the last 7 days." />
            ) : null}
          </div>
          <div className={styles.mobileEvidenceList}>
            {paging.rows.map((item) => (
              <article className={styles.mobileEvidenceRow} key={item.day}>
                <span className={`${styles.mobileEvidenceIcon} ${item.tone === "missing" ? styles.mobileEvidenceMissing : ""}`}>
                  {item.id ? <PhotoThumb src={item.photo_url} /> : <Icon name="alert" size={24} />}
                </span>
                <span className={styles.mobileEvidenceCopy}>
                  <strong>
                    {item.day}
                    {item.id ? ` · ${item.id}` : ""}
                  </strong>
                  <small>
                    <CheckText text={item.mobileDetail} />
                  </small>
                </span>
                <StatusBadge label={item.status} tone={item.tone} />
              </article>
            ))}
          </div>
        </section>

        <section className={styles.specCard} aria-label="Requirement spec">
          <h2>Requirement spec</h2>
          <div className={styles.specRow}>
            <span>Contract wording</span>
            <strong>{current?.wording}</strong>
          </div>
          <div className={styles.specRow}>
            <span>Evidence needed</span>
            <div className={styles.specChips}>
              {(current?.proof_types ?? []).map((type) => (
                <span key={type}>• {pretty(type)}</span>
              ))}
            </div>
          </div>
          <div className={styles.specRow}>
            <span>Target</span>
            <strong>{current?.target_percent}% of required days</strong>
          </div>
          <div className={styles.specRow}>
            <span>Minimum photos</span>
            <strong>{current?.min_photos ?? 0}</strong>
          </div>
          <div className={styles.specRow}>
            <span>Fix within</span>
            <strong>{current?.sla_hours ? `${current.sla_hours} hours` : "—"}</strong>
          </div>
        </section>
      </div>
    </div>
  );
}

export function SiteRequirementDetails({ role = "admin" }: { role?: SiteRole }) {
  const { routes } = useSiteRoutes(role);
  const params = useParams<{ requirementId: string }>();
  return (
    <main className={shell.page}>
      <AdminSidebar role={role} />
      <section className={shell.main}>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>{routes.sitesLabel} / Requirement</p>
          <GlobalSearch className={shell.search} />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          <RequirementDetails key={params.requirementId} role={role} />
        </div>
      </section>
      <MobileFooter role={role} activeTab="more" />
    </main>
  );
}
