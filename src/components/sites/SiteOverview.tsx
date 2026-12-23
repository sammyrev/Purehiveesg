/* eslint-disable @next/next/no-img-element -- Figma-exported dashboard assets are local SVGs. */
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ApiError, download_file } from "@/lib/api";
import { FileImg } from "@/components/FilePhoto";
import { useAppSelector } from "@/store/hooks";
import { useAction, useResource } from "@/store/useResource";
import type { ApiRecord } from "@/lib/work_types";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { SiteTabs } from "./SiteTabs";
import { useSiteRoutes, type SiteRole } from "./siteRoutes";
import type { ApiRequirementRow, ApiSiteDetail } from "./siteTypes";
import { combined_percent, useContractCoverage } from "./useContractCoverage";
import styles from "./SiteOverview.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "chevron-down"
  | "chevron-left"
  | "contract"
  | "file"
  | "grid"
  | "logout"
  | "message"
  | "more"
  | "settings"
  | "sites"
  | "team"
  | "clipboard";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: (
    <>
      <circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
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
      className={styles.icon}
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

type Tone = "partial" | "covered" | "missing";
type ClientRow = { client_id: string; name: string };
type TeamMember = { user_id: string; full_name: string; role: string };

const initials_of = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const role_word = (role: string): string => (role === "supervisor" ? "Supervisor" : "Operative");
const cadence_word = (cadence: string): string => cadence[0].toUpperCase() + cadence.slice(1);

function StatusBadge({ tone, children }: { tone: "partial" | "covered" | "missing"; children: ReactNode }) {
  return (
    <span className={`${styles.statusBadge} ${styles[`statusBadge${tone[0].toUpperCase()}${tone.slice(1)}`]}`}>
      <img
        src={`/assets/site-detail/${tone === "partial" ? "dot-partial.svg" : tone === "covered" ? "dot-active.svg" : "dot-covered.svg"}`}
        alt=""
      />
      {children}
    </span>
  );
}

export function SiteOverview({ role = "admin" }: { role?: SiteRole }) {
  const { site_id, routes } = useSiteRoutes(role);
  const router = useRouter();
  const token = useAppSelector((state) => state.auth.token);
  const act = useAction();
  const detail = useResource<{ site: ApiSiteDetail }>(`site:${site_id}`, site_id ? `/api/sites/${site_id}` : null);
  const site = detail.data?.site ?? null;
  const cover = useContractCoverage(site_id);
  const first_contract = cover.rows[0];
  const requirement_list = useResource<{ requirements: ApiRequirementRow[] } | ApiRequirementRow[]>(
    `contract:${first_contract?.contract.contract_id}:requirements`,
    first_contract ? `/api/contracts/${first_contract.contract.contract_id}/requirements` : null,
  );
  const requirement_rows = requirement_list.data
    ? Array.isArray(requirement_list.data)
      ? requirement_list.data
      : requirement_list.data.requirements
    : [];
  const evidence = useResource<{ records: ApiRecord[] }>(
    `site:${site_id}:evidence-recent`,
    site_id ? `/api/evidence?site_id=${site_id}&page_size=100` : null,
  );
  const issues = useResource<{ issues: { state: string }[] }>(
    `site:${site_id}:issues-all`,
    site_id ? `/api/issues?site_id=${site_id}&page_size=100` : null,
  );
  const clients = useResource<{ clients: ClientRow[] }>("clients:list", role === "admin" ? "/api/clients" : null);
  const loading = detail.loading && !detail.data;
  const [editOpen, setEditOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editDropdown, setEditDropdown] = useState<"client" | "siteType" | "supervisor" | null>(null);
  const [siteName, setSiteName] = useState("");
  const [client, setClient] = useState("");
  const [address, setAddress] = useState("");
  const [siteType, setSiteType] = useState("Commercial office");
  const [supervisor, setSupervisor] = useState("");
  const [accessNotes, setAccessNotes] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const team_list = useResource<{ members: TeamMember[] }>("team:members", editOpen ? "/api/team" : null);
  const site_name = site?.name ?? "";
  const records = evidence.data?.records ?? [];
  const [opened_at] = useState(() => Date.now());
  const week_start = new Date(opened_at - 7 * 86_400_000).toISOString();
  const week_records = records.filter((record) => record.submitted_at && record.submitted_at >= week_start);
  const pending = records.filter((record) => record.state === "pending");
  const oldest = pending
    .map((record) => record.submitted_at)
    .filter(Boolean)
    .sort()[0];
  const oldest_hours = oldest ? Math.max(1, Math.round((opened_at - new Date(oldest).getTime()) / 3_600_000)) : null;
  const percent = combined_percent(cover.rows, site_id ?? undefined).percent;
  const target = first_contract?.contract.target_percent;
  const site_issues = issues.data?.issues ?? [];
  const open_issues = site_issues.filter((issue) => issue.state !== "resolved").length;
  const awaiting_issues = site_issues.filter((issue) => issue.state === "awaiting_verification").length;
  const stats = [
    {
      label: "Evidence coverage",
      mobileLabel: "Coverage",
      value: percent === null ? "—" : `${percent}%`,
      note: target ? `Target ${target}% · month to date` : "Month to date",
      mobileNote: target ? `Target ${target}%` : "",
      icon: "coverage.svg",
    },
    {
      label: "Evidence this week",
      mobileLabel: "This week",
      value: fmt_count(week_records.length),
      note: `From ${new Set(week_records.map((record) => record.submitter_user_id)).size} operatives`,
      mobileNote: "records",
      icon: "camera.svg",
    },
    {
      label: "Open issues",
      mobileLabel: "Open issues",
      value: fmt_count(open_issues),
      note: `${awaiting_issues} awaiting verification`,
      mobileNote: "",
      icon: "issues.svg",
    },
    {
      label: "Awaiting verification",
      mobileLabel: "To verify",
      value: fmt_count(pending.length),
      note: oldest_hours ? `Oldest ${oldest_hours} hrs` : "Nothing waiting",
      mobileNote: "",
      icon: "clock.svg",
    },
  ];
  const requirements = requirement_rows.map((row) => {
    const totals = first_contract?.coverage.by_requirement?.[row.requirement_id];
    const required = totals?.required ?? 0;
    const verified = totals?.verified ?? 0;
    const tone: Tone = required === 0 || verified >= required ? "covered" : verified === 0 ? "missing" : "partial";
    return {
      id: row.requirement_id,
      title: row.current?.wording ?? row.reference,
      detail: row.current ? `${cadence_word(row.current.cadence)} · ${row.current.proof_types.join(" + ")}` : "",
      completed: `${verified}/${required}`,
      width: `${required ? Math.round((verified / required) * 100) : 100}%`,
      tone,
      status: tone === "covered" ? "Covered" : tone === "missing" ? "Missing" : "Partial",
    };
  });
  const recentEvidence = records.filter((record) => record.first_file_url).slice(0, 8);
  const team = (site?.team ?? []).map((member) => ({
    initials: initials_of(member.full_name),
    name: member.full_name,
    role: role_word(member.role),
  }));
  const req_paging = usePagination(requirements, site_id ?? "");
  const team_paging = usePagination(team, site_id ?? "");
  const members = team_list.data?.members ?? [];
  const supervisors = members.filter((member) => member.role === "supervisor");

  /** Opens the edit drawer with the site's current values. */
  const openEdit = () => {
    if (!site) return;
    setSiteName(site.name);
    setClient(site.client?.name ?? "");
    setAddress(site.address);
    setSiteType(site.site_type ?? "Commercial office");
    setSupervisor(site.supervisors[0]?.full_name ?? "");
    setAccessNotes(site.access_notes ?? "");
    setEditError(null);
    setEditOpen(true);
  };
  /** Saves the changed fields, then moves the supervisor assignment if it changed. */
  const saveEdit = async () => {
    if (!site) return;
    setSaving(true);
    setEditError(null);
    try {
      const chosen_client = clients.data?.clients.find((item) => item.name === client);
      await act({
        method: "PATCH",
        path: `/api/sites/${site.site_id}`,
        invalidate: ["site", "sites", "dashboard"],
        body: {
          name: siteName.trim(),
          address: address.trim(),
          site_type: siteType,
          access_notes: accessNotes.trim() || null,
          ...(chosen_client && chosen_client.client_id !== site.client?.client_id ? { client_id: chosen_client.client_id } : {}),
        },
      });
      const next = supervisors.find((member) => member.full_name === supervisor);
      if (next && next.user_id !== site.supervisors[0]?.user_id) {
        await act({
          method: "POST",
          path: `/api/sites/${site.site_id}/assignments`,
          body: { user_id: next.user_id, role: "supervisor" },
          invalidate: ["site", "sites"],
        });
        if (site.supervisors[0])
          await act({
            method: "DELETE",
            path: `/api/sites/${site.site_id}/assignments/${site.supervisors[0].user_id}`,
            invalidate: ["site", "sites"],
          });
      }
      closeEdit();
    } catch (error) {
      setEditError(error instanceof ApiError ? (error.field_errors[0]?.message ?? error.message) : "We couldn't save the changes.");
    } finally {
      setSaving(false);
    }
  };
  /** Archives the site (it stops taking new work; history stays) and goes back to the list. */
  const archiveSite = async () => {
    if (!site) return;
    try {
      await act({ method: "POST", path: `/api/sites/${site.site_id}/archive`, invalidate: ["site", "sites", "dashboard"] });
      router.push(routes.sites);
    } catch (error) {
      setEditError(error instanceof ApiError ? error.message : "We couldn't archive the site.");
    }
  };
  useEffect(() => {
    if (!editDropdown) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Element | null;
      if (target?.closest(`[data-dropdown="${editDropdown}"]`)) return;
      setEditDropdown(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEditDropdown(null);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [editDropdown]);
  const closeEdit = () => {
    setEditOpen(false);
    setEditDropdown(null);
  };
  const renderEditDropdown = (
    id: "client" | "siteType" | "supervisor",
    label: string,
    value: string,
    options: string[],
    onChange: (nextValue: string) => void,
  ) => (
    <label className={styles.editFormGroup} data-dropdown={id}>
      <span className={styles.editFormLabel}>{label}</span>
      <span className={styles.editDropdownWrap}>
        <button
          className={styles.editFieldButton}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={editDropdown === id}
          onClick={() => setEditDropdown((current) => (current === id ? null : id))}
        >
          <span>{value}</span>
          <img src="/assets/dashboard/drawer-chevron.svg" alt="" />
        </button>
        {editDropdown === id ? (
          <span className={styles.editDropdownMenu} role="listbox">
            {options.map((option) => (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={option === value}
                onClick={() => {
                  onChange(option);
                  setEditDropdown(null);
                }}
              >
                {option}
              </button>
            ))}
          </span>
        ) : null}
      </span>
    </label>
  );

  return (
    <main className={styles.page}>
      <AdminSidebar role={role} />

      <section className={styles.main}>
        <header className={styles.topbar}>
          <p className={styles.breadcrumb}>
            {routes.sitesLabel} / {site_name}
          </p>
          <GlobalSearch className={styles.globalSearch} icon="/assets/site-detail/search.svg" />
          <NotificationBell />
        </header>

        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="site" />
          ) : (
            <>
              <header className={styles.mobileSiteTop}>
                <Link className={styles.mobileBack} href={routes.sites} aria-label="Back to sites">
                  <Icon name="chevron-left" size={20} />
                </Link>
                <h1 className={styles.mobileSiteTitle}>{site_name}</h1>
                {role === "admin" ? (
                  <div className={styles.mobileMoreWrap}>
                    <button
                      className={styles.mobileMore}
                      type="button"
                      aria-label="More site options"
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      onClick={() => setMenuOpen((open) => !open)}
                    >
                      <Icon name="more" size={20} />
                    </button>
                    {menuOpen ? (
                      <div className={styles.mobileMoreMenu} role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            openEdit();
                          }}
                        >
                          Edit site
                        </button>
                        <button
                          className={styles.mobileMoreDanger}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            run_in_background(archiveSite());
                          }}
                        >
                          Archive site
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </header>
              {menuOpen ? (
                <button className={styles.mobileMoreScrim} type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
              ) : null}

              <div className={styles.breadcrumbRow}>
                <Link href={routes.sites}>{routes.sitesLabel}</Link>
                <img src="/assets/site-detail/chevron-right.svg" alt="" />
                <span>{site_name}</span>
              </div>

              <div className={styles.siteHeader}>
                <Link className={styles.backButton} href={routes.sites} aria-label="Back to sites">
                  <Icon name="chevron-left" size={20} />
                </Link>
                <div className={styles.siteIconTile}>
                  <img src="/assets/site-detail/building.svg" alt="" />
                </div>
                <div className={styles.siteHeaderCopy}>
                  <div className={styles.siteTitleRow}>
                    <h1 className={styles.desktopSiteTitle}>{site_name}</h1>
                    <div className={styles.siteBadgeRow}>
                      <span className={styles.activeBadge}>
                        <img src="/assets/site-detail/dot-active.svg" alt="" />
                        {site?.status === "archived" ? "Archived" : "Active"}
                      </span>
                      <span className={styles.contractsBadge}>
                        <img src="/assets/site-detail/neutral-dot.svg" alt="" />
                        {fmt_count(cover.contracts.length)} contract{cover.contracts.length === 1 ? "" : "s"}
                      </span>
                    </div>
                  </div>
                  <div className={styles.siteMetaRow}>
                    <span className={styles.desktopMeta}>
                      <img src="/assets/site-detail/pin.svg" alt="" />
                      {site?.address}
                    </span>
                    <span className={styles.desktopMeta}>
                      <img src="/assets/site-detail/contract.svg" alt="" />
                      {site?.client?.name ?? "—"} · {fmt_count(cover.contracts.length)} contract{cover.contracts.length === 1 ? "" : "s"}
                    </span>
                    <span className={styles.mobileMeta}>
                      <img src="/assets/site-detail/pin.svg" alt="" />
                      {site?.address} · {site?.client?.name ?? "—"}
                    </span>
                  </div>
                </div>
                <div className={styles.siteActions}>
                  {role === "admin" ? (
                    <button className={styles.secondaryButton} type="button" onClick={openEdit}>
                      <img src="/assets/site-detail/edit.svg" alt="" />
                      Edit site
                    </button>
                  ) : null}
                  <Link className={styles.primaryButton} href={`/${role}/reports/new`}>
                    <img src="/assets/site-detail/report.svg" alt="" />
                    Generate report
                  </Link>
                </div>
              </div>

              <SiteTabs current="overview" role={role} />

              <div className={styles.statsGrid}>
                {stats.map((stat) => (
                  <article className={styles.statCard} key={stat.label}>
                    <div className={styles.statLabel}>
                      <span className={styles.statIconTile}>
                        <img src={`/assets/site-detail/${stat.icon}`} alt="" />
                      </span>
                      <span className={styles.desktopStatLabel}>{stat.label}</span>
                      <span className={styles.mobileStatLabel}>{stat.mobileLabel}</span>
                    </div>
                    <strong>{stat.value}</strong>
                    {stat.note || stat.mobileNote ? (
                      <small>
                        <span className={styles.desktopStatNote}>{stat.note}</span>
                        {stat.mobileNote ? <span className={styles.mobileStatNote}>{stat.mobileNote}</span> : null}
                      </small>
                    ) : null}
                  </article>
                ))}
              </div>

              <div className={styles.dashboardGrid}>
                <div className={styles.leftColumn}>
                  <section className={`${styles.card} ${styles.contractCard}`}>
                    <div className={styles.cardHeader}>
                      <div>
                        <h2 className={styles.desktopCardTitle}>Contract requirements · this week</h2>
                        <h2 className={styles.mobileCardTitle}>Requirements this week</h2>
                        <p className={styles.desktopCardCopy}>
                          {first_contract
                            ? `${first_contract.contract.client?.name ?? ""} — ${first_contract.contract.name}`
                            : "No active contract at this site"}
                        </p>
                      </div>
                      {role === "admin" && first_contract ? (
                        <Link className={styles.textLink} href={`/admin/contracts/${first_contract.contract.contract_id}`}>
                          Open contract
                          <img src="/assets/site-detail/chevron-right-small.svg" alt="" />
                        </Link>
                      ) : null}
                    </div>
                    <div className={styles.requirements}>
                      {requirements.length === 0 ? (
                        <EmptyBasket compact title="No requirements yet" copy="Contract requirements for this site will appear here." />
                      ) : null}
                      {req_paging.rows.map((requirement) => (
                        <div className={styles.requirementRow} key={requirement.id}>
                          <div className={styles.requirementCopy}>
                            <strong>{requirement.title}</strong>
                            <small className={styles.desktopRequirementDetail}>{requirement.detail}</small>
                          </div>
                          <div className={styles.requirementProgress}>
                            <span className={styles.progressTrack}>
                              <i
                                className={styles[`progress${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]}
                                style={{ width: requirement.width }}
                              />
                            </span>
                            <strong>{requirement.completed}</strong>
                            <StatusBadge tone={requirement.tone}>{requirement.status}</StatusBadge>
                          </div>
                        </div>
                      ))}
                      {requirements.length > 0 ? <Pagination state={req_paging} noun="requirements" /> : null}
                    </div>
                  </section>

                  <section className={`${styles.card} ${styles.evidenceCard}`}>
                    <div className={styles.cardHeader}>
                      <div>
                        <h2>Recent evidence</h2>
                        <p>Latest photos from this site</p>
                      </div>
                      <Link className={styles.textLink} href={routes.siteEvidence}>
                        All evidence
                        <img src="/assets/site-detail/chevron-right-small.svg" alt="" />
                      </Link>
                    </div>
                    <div className={styles.photoGrid}>
                      {recentEvidence.map((item) => (
                        <Link
                          prefetch={false}
                          className={styles.photoButton}
                          href={routes.evidenceRecord(item.record_id)}
                          key={item.record_id}
                          aria-label={`View ${item.activity_name ?? "evidence"}`}
                        >
                          <FileImg
                            className={styles.evidencePhoto}
                            src={item.first_file_url}
                            alt={item.activity_name ?? "Evidence photo"}
                          />
                        </Link>
                      ))}
                      {recentEvidence.length === 0 ? <p>No photos yet.</p> : null}
                      {recentEvidence.length === 0 ? (
                        <EmptyBasket compact title="No evidence yet" copy="Recent photos from this site will appear here." />
                      ) : null}
                    </div>
                  </section>
                </div>

                <div className={styles.rightColumn}>
                  <section className={`${styles.card} ${styles.infoCard}`}>
                    <div className={styles.cardHeader}>
                      <h2>Site information</h2>
                    </div>
                    {[
                      ["Client", site?.client?.name ?? "—"],
                      ["Site type", site?.site_type ?? "—"],
                      ["Supervisor", site?.supervisors[0]?.full_name ?? "Unassigned"],
                      ["Access", site?.access_notes ?? "—"],
                      ["Location radius", site?.location ? `${site.location.radius_m} m` : "—"],
                    ].map(([label, value], index) => (
                      <div className={`${styles.infoRow} ${index === 4 ? styles.infoRowLast : ""}`} key={label}>
                        <span>{label}</span>
                        <strong>{value}</strong>
                      </div>
                    ))}
                  </section>
                  <section className={`${styles.card} ${styles.teamCard}`}>
                    <div className={styles.cardHeader}>
                      <h2>Team on site</h2>
                      {role === "admin" ? (
                        <Link className={styles.textLink} href="/admin/team">
                          Manage
                          <img src="/assets/site-detail/chevron-right-small.svg" alt="" />
                        </Link>
                      ) : null}
                    </div>
                    <div className={styles.teamList}>
                      {team_paging.rows.map((member) => (
                        <div className={styles.teamMember} key={member.name}>
                          <span className={styles.teamAvatar}>{member.initials}</span>
                          <span>
                            <strong>{member.name}</strong>
                            <small>{member.role}</small>
                          </span>
                        </div>
                      ))}
                      {team.length > 0 ? <Pagination state={team_paging} noun="people" /> : null}
                    </div>
                  </section>
                  <section className={`${styles.card} ${styles.qrCard}`}>
                    <div className={styles.qrCode} aria-hidden="true">
                      {Array.from({ length: 36 }, (_, index) => (
                        <i className={index % 3 === 0 || index % 5 === 0 || index % 7 === 0 ? styles.qrDark : styles.qrLight} key={index} />
                      ))}
                    </div>
                    <div>
                      <h2>Site QR code</h2>
                      <p>Operatives scan this to open the site and start recording.</p>
                      <button
                        className={styles.textLink}
                        type="button"
                        disabled={role !== "admin"}
                        onClick={() => run_in_background(download_file(`/api/sites/${site_id}/qr.pdf`, token, "site-qr.pdf"))}
                      >
                        Download PDF
                        <img src="/assets/site-detail/chevron-right-small.svg" alt="" />
                      </button>
                    </div>
                  </section>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
      <MobileFooter role={role} />
      {editOpen ? (
        <div className={styles.editLayer}>
          <button className={styles.editScrim} type="button" aria-label="Close edit site drawer" onClick={closeEdit} />
          <aside className={styles.editDrawer} role="dialog" aria-modal="true" aria-labelledby="edit-site-title">
            <header className={styles.editDrawerHeader}>
              <button className={styles.editBack} type="button" aria-label="Back" onClick={closeEdit}>
                <Icon name="chevron-left" size={20} />
              </button>
              <div className={styles.editHeaderCopy}>
                <h2 id="edit-site-title">
                  <span className={styles.desktopEditTitle}>Edit site information</span>
                  <span className={styles.mobileEditTitle}>Edit site</span>
                </h2>
                <p className={styles.editSubtitle}>Changes are recorded in the audit history.</p>
              </div>
              <button className={styles.editClose} type="button" aria-label="Close drawer" onClick={closeEdit}>
                <img src="/assets/dashboard/drawer-close.svg" alt="" />
              </button>
            </header>
            <div className={styles.editBody}>
              <label className={styles.editFormGroup}>
                <span className={styles.editFormLabel}>Site name</span>
                <input className={styles.editField} value={siteName} onChange={(event) => setSiteName(event.target.value)} />
              </label>
              {renderEditDropdown(
                "client",
                "Client",
                client,
                (clients.data?.clients ?? []).map((item) => item.name),
                setClient,
              )}
              <label className={styles.editFormGroup}>
                <span className={styles.editFormLabel}>Address</span>
                <input className={styles.editField} value={address} onChange={(event) => setAddress(event.target.value)} />
              </label>
              <div className={styles.editFormRow}>
                {renderEditDropdown(
                  "siteType",
                  "Site type",
                  siteType,
                  ["Commercial office", "Healthcare", "Education", "Residential"],
                  setSiteType,
                )}
              </div>
              {renderEditDropdown(
                "supervisor",
                "Site supervisor",
                supervisor || "Choose a supervisor",
                supervisors.map((member) => member.full_name),
                setSupervisor,
              )}
              <label className={styles.editFormGroup}>
                <span className={styles.editFormLabel}>Access notes</span>
                <textarea className={styles.editTextarea} value={accessNotes} onChange={(event) => setAccessNotes(event.target.value)} />
              </label>
              <div className={styles.archiveNotice}>
                <strong>Archive this site</strong>
                <p>Stops new evidence being recorded. Existing evidence, issues and reports stay in the audit history.</p>
                <button type="button" onClick={() => run_in_background(archiveSite())}>
                  Archive site
                </button>
              </div>
            </div>
            <footer className={styles.editFooter}>
              <button className={styles.editCancel} type="button" onClick={closeEdit}>
                Cancel
              </button>
              {editError ? (
                <p role="alert" style={{ color: "#b42318", margin: "0 12px 0 0", fontSize: 13 }}>
                  {editError}
                </p>
              ) : null}
              <button className={styles.editSave} type="button" disabled={saving} onClick={() => run_in_background(saveEdit())}>
                {saving ? "Saving…" : "Save changes"}
              </button>
            </footer>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
