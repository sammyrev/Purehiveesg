/* eslint-disable @next/next/no-img-element -- Figma-exported dashboard assets are local SVGs. */
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError } from "@/lib/api";
import { day_label, time_label } from "@/lib/work_types";
import { useAction, useResource } from "@/store/useResource";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { siteRoutes, type SiteRole } from "./siteRoutes";
import type { ApiSiteRow } from "./siteTypes";
import { combined_percent, useContractCoverage } from "./useContractCoverage";
import { EmptyBasket } from "@/components/EmptyBasket";
import { empty_location, SiteLocationPicker, type PickedLocation } from "./SiteLocationPicker";
import styles from "./SitesList.module.css";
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
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="2.4" />,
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

type FilterKey = "all" | "attention" | "archived";
type SiteRowData = {
  id: string;
  name: string;
  address: string;
  client: string;
  supervisor: string;
  coverage: number | null;
  issues: string;
  issueTone: "none" | "warning" | "danger";
  last: string;
  tags: string[];
};
type AttentionRow = { site_id: string; open_issues: number; overdue_issues: number; attention: "ok" | "watch" | "needs_attention" };
type ClientRow = { client_id: string; name: string };
type TeamMember = { user_id: string; full_name: string; role: "admin" | "supervisor" | "operator" };

const listText: Record<SiteRole, { title: string; subtitle: string; canAddSite: boolean }> = {
  admin: {
    title: "Sites",
    subtitle: "Buildings and locations your teams clean. Each site has its own evidence, issues and contract requirements.",
    canAddSite: true,
  },
  supervisor: { title: "My sites", subtitle: "The sites you supervise.", canAddSite: false },
};

const initials_of = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** "08:42 today", "Yesterday" or a short date, from the latest evidence time. */
const last_label = (iso: string | undefined): string => {
  if (!iso) return "—";
  const day = day_label(iso);
  return day === "Today" ? `${time_label(iso)} today` : day;
};

function SiteRow({ site, href }: { site: SiteRowData; href: string }) {
  const content = (
    <>
      <div className={styles.siteCell}>
        <span className={styles.siteIcon}>
          <img src="/assets/dashboard/sites-building.svg" alt="" />
        </span>
        <span className={styles.siteCopy}>
          <strong>{site.name}</strong>
          <small>{site.address}</small>
        </span>
      </div>
      <span className={styles.cellText}>{site.client}</span>
      <div className={styles.supervisorCell}>
        <span>{site.supervisor}</span>
      </div>
      <div className={styles.coverageCell}>
        <span className={styles.progressTrack}>
          <i
            className={
              site.coverage === null
                ? ""
                : site.coverage >= 90
                  ? styles.progressSuccess
                  : site.coverage < 75
                    ? styles.progressDanger
                    : styles.progressWarning
            }
            style={{ width: `${site.coverage ?? 0}%` }}
          />
        </span>
        <strong>{site.coverage === null ? "—" : `${site.coverage}%`}</strong>
      </div>
      <div className={styles.issuesCell}>
        {site.issueTone === "none" ? (
          <span className={styles.noIssues}>{site.issues}</span>
        ) : (
          <span className={`${styles.issueBadge} ${site.issueTone === "danger" ? styles.issueBadgeDanger : styles.issueBadgeWarning}`}>
            <img src={`/assets/dashboard/${site.issueTone === "danger" ? "sites-dot-danger.svg" : "sites-dot.svg"}`} alt="" />
            {site.issues}
          </span>
        )}
      </div>
      <span className={`${styles.cellText} ${site.last === "Yesterday" ? styles.mutedText : ""}`}>{site.last}</span>
      <span className={styles.rowChevron}>
        <img src="/assets/dashboard/sites-chevron-right.svg" alt="" />
      </span>
    </>
  );
  return (
    <Link prefetch={false} className={styles.tableRow} href={href}>
      {content}
    </Link>
  );
}

function MobileSiteCard({ site, href }: { site: SiteRowData; href: string }) {
  const coverageClass =
    site.coverage === null
      ? ""
      : site.coverage >= 90
        ? styles.progressSuccess
        : site.coverage < 75
          ? styles.progressDanger
          : styles.progressWarning;
  const content = (
    <>
      <div className={styles.mobileSiteCardTop}>
        <span className={styles.mobileSiteIcon}>
          <img src="/assets/dashboard/sites-building.svg" alt="" />
        </span>
        <span className={styles.mobileSiteCopy}>
          <strong>{site.name}</strong>
          <small>
            {site.client} · {site.supervisor}
          </small>
        </span>
        {site.issueTone === "none" ? (
          <span className={styles.mobileSiteChevron}>
            <img src="/assets/dashboard/sites-chevron-right.svg" alt="" />
          </span>
        ) : (
          <span
            className={`${styles.mobileIssueBadge} ${site.issueTone === "danger" ? styles.issueBadgeDanger : styles.issueBadgeWarning}`}
          >
            <img src={`/assets/dashboard/${site.issueTone === "danger" ? "sites-dot-danger.svg" : "sites-dot.svg"}`} alt="" />
            {site.issues}
          </span>
        )}
      </div>
      <div className={styles.mobileCoverage}>
        <span className={styles.mobileProgressTrack}>
          <i className={coverageClass} style={{ width: `${site.coverage ?? 0}%` }} />
        </span>
        <strong>{site.coverage === null ? "—" : `${site.coverage}%`}</strong>
      </div>
    </>
  );
  return (
    <Link prefetch={false} className={styles.mobileSiteCard} href={href}>
      {content}
    </Link>
  );
}

export function SitesList({ role = "admin" }: { role?: SiteRole }) {
  const routes = siteRoutes(role);
  const { title, subtitle, canAddSite } = listText[role];
  const token_action = useAction();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const list = useResource<{ sites: ApiSiteRow[] }>("sites:list:all", "/api/sites?status=all&page_size=100");
  const dash = useResource<{ sites: AttentionRow[] }>("dashboard:me", "/api/dashboard");
  const clients = useResource<{ clients: ClientRow[] }>("clients:list", canAddSite ? "/api/clients" : null);
  const team = useResource<{ members: TeamMember[] }>("team:members", canAddSite && drawerOpen ? "/api/team" : null);
  const cover = useContractCoverage();
  const recent = useResource<{ records: { site_id: string; submitted_at: string | null }[] }>(
    "evidence:list:recent",
    "/api/evidence?page_size=100",
  );
  const last_by_site = new Map<string, string>();
  (recent.data?.records ?? []).forEach((record) => {
    if (record.submitted_at && !last_by_site.has(record.site_id)) last_by_site.set(record.site_id, record.submitted_at);
  });
  const loading = list.loading && !list.data;
  const attention = new Map((dash.data?.sites ?? []).map((row) => [row.site_id, row]));
  const rows: SiteRowData[] = (list.data?.sites ?? []).map((site) => {
    const row = attention.get(site.site_id);
    const supervisor = site.supervisors[0]?.full_name ?? "Unassigned";
    const open = row?.open_issues ?? 0;
    const tags = [site.status === "archived" ? "archived" : "", row && row.attention !== "ok" ? "attention" : ""].filter(Boolean);
    return {
      id: site.site_id,
      name: site.name,
      address: site.address,
      client: site.client?.name ?? "—",
      supervisor,
      coverage: combined_percent(cover.rows, site.site_id).percent,
      issues: open ? `${fmt_count(open)} open` : "—",
      issueTone: (row?.overdue_issues ?? 0) > 0 ? "danger" : open ? "warning" : "none",
      last: site.status === "archived" ? "Archived" : last_label(last_by_site.get(site.site_id)),
      tags,
    };
  });
  const filterOptions: Array<{ key: FilterKey; label: string; mobileLabel: string }> = [
    { key: "all", label: `All sites · ${fmt_count(rows.length)}`, mobileLabel: `All · ${fmt_count(rows.length)}` },
    {
      key: "attention",
      label: `Needs attention · ${rows.filter((r) => r.tags.includes("attention")).length}`,
      mobileLabel: `Needs attention · ${rows.filter((r) => r.tags.includes("attention")).length}`,
    },
    { key: "archived", label: `Archived · ${rows.filter((r) => r.tags.includes("archived")).length}`, mobileLabel: "Archived" },
  ];
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const [openDropdown, setOpenDropdown] = useState<"siteType" | "supervisor" | null>(null);
  const [siteName, setSiteName] = useState("");
  const [client, setClient] = useState("");
  const [location, setLocation] = useState<PickedLocation>(empty_location);
  const [siteType, setSiteType] = useState("Commercial office");
  const [supervisor, setSupervisor] = useState("");
  const [notes, setNotes] = useState("");
  const [operativeIds, setOperativeIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const members = team.data?.members ?? [];
  const supervisors = members.filter((member) => member.role === "supervisor");
  const operativeChoices = members.filter((member) => member.role === "operator");
  const operatives = operativeChoices
    .filter((member) => operativeIds.includes(member.user_id))
    .map((member) => ({ id: member.user_id, initials: initials_of(member.full_name), name: member.full_name }));
  const filteredRows = useMemo(
    () =>
      rows.filter((site) => {
        const normalizedQuery = query.trim().toLowerCase();
        const matchesQuery =
          !normalizedQuery ||
          [site.name, site.address, site.client, site.supervisor].some((value) => value.toLowerCase().includes(normalizedQuery));
        const matchesFilter = filter === "all" || site.tags.includes(filter);
        return matchesQuery && matchesFilter;
      }),
    [filter, query, rows],
  );
  const paging = usePagination(filteredRows, `${filter}|${query}`);
  useEffect(() => {
    if (!openDropdown) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Element | null;
      if (target?.closest(`[data-dropdown="${openDropdown}"]`)) return;
      setOpenDropdown(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDropdown]);
  const closeDrawer = () => {
    setDrawerOpen(false);
    setOpenDropdown(null);
    setFormError(null);
  };
  const addOperative = (user_id: string) => {
    if (user_id) setOperativeIds((current) => (current.includes(user_id) ? current : [...current, user_id]));
  };
  /** Creates the client when the typed name is new, then the site, then refreshes the list. */
  const saveSite = async () => {
    setFormError(null);
    if (!siteName.trim() || !client.trim() || !location.address.trim()) return setFormError("Add the site name, client and address.");
    if (location.latitude === null || location.longitude === null)
      return setFormError("Search for the address and pick a match, so we can place the site on the map.");
    if (!location.confirmed) return setFormError("Confirm the exact location on the map before saving.");
    setSaving(true);
    try {
      const existing = clients.data?.clients.find((item) => item.name.toLowerCase() === client.trim().toLowerCase());
      const client_id =
        existing?.client_id ??
        (
          await token_action<{ client: { client_id: string } }>({
            method: "POST",
            path: "/api/clients",
            body: { name: client.trim() },
            invalidate: ["clients"],
          })
        ).client.client_id;
      const chosen = supervisors.find((member) => member.full_name === supervisor);
      await token_action({
        method: "POST",
        path: "/api/sites",
        idempotency_key: crypto.randomUUID(),
        invalidate: ["sites", "dashboard", "contracts"],
        body: {
          name: siteName.trim(),
          client_id,
          address: location.address.trim(),
          site_type: siteType,
          access_notes: notes.trim() || null,
          latitude: location.latitude,
          longitude: location.longitude,
          supervisor_user_ids: chosen ? [chosen.user_id] : [],
          operator_user_ids: operativeIds,
        },
      });
      setSiteName("");
      setClient("");
      setLocation(empty_location);
      setNotes("");
      setOperativeIds([]);
      setSupervisor("");
      closeDrawer();
    } catch (error) {
      setFormError(error instanceof ApiError ? (error.field_errors[0]?.message ?? error.message) : "We couldn't save the site. Try again.");
    } finally {
      setSaving(false);
    }
  };
  const teamLoading = team.loading && !team.data;
  const emptyRoleHint = (role: string) => (
    <p className={styles.fieldHint}>
      No {role} yet. <Link href="/admin/team">Invite {role} on the Team page</Link> first, then assign them here.
    </p>
  );
  const renderDropdown = (
    id: "siteType" | "supervisor",
    label: string,
    value: string,
    options: string[],
    onChange: (nextValue: string) => void,
    empty?: ReactNode,
  ) => (
    <div className={styles.formGroup}>
      <span className={styles.formLabel}>{label}</span>
      <div className={styles.dropdownWrap} data-dropdown={id}>
        <button
          className={styles.fieldButton}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={openDropdown === id}
          disabled={options.length === 0}
          onClick={() => setOpenDropdown((current) => (current === id ? null : id))}
        >
          <span>{value}</span>
          <img src="/assets/dashboard/drawer-chevron.svg" alt="" />
        </button>
        {openDropdown === id ? (
          <div className={styles.dropdownMenu} role="listbox">
            {options.map((option) => (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={option === value}
                onClick={() => {
                  onChange(option);
                  setOpenDropdown(null);
                }}
              >
                {option}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {options.length === 0 ? empty : null}
    </div>
  );

  return (
    <main className={styles.page}>
      <AdminSidebar role={role} />
      <section className={styles.main}>
        <header className={styles.topbar}>
          <p className={styles.breadcrumb}>{routes.sitesLabel}</p>
          <GlobalSearch className={styles.globalSearch} icon="/assets/dashboard/topbar-search.svg" />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="sites" />
          ) : (
            <>
              <header className={styles.mobileSitesHeader}>
                <h1>{title}</h1>
                <button type="button" aria-label="More site options">
                  <Icon name="more" size={20} />
                </button>
              </header>
              <div className={styles.mobileSitesControls}>
                <label className={styles.mobileSiteSearch}>
                  <img src="/assets/dashboard/topbar-search.svg" alt="" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search sites"
                    aria-label="Search sites"
                  />
                </label>
                <div className={styles.mobileFilterChips}>
                  {filterOptions.map((option) => (
                    <button
                      className={`${styles.filterChip} ${filter === option.key ? styles.filterChipActive : ""}`}
                      key={option.key}
                      type="button"
                      onClick={() => setFilter(option.key)}
                    >
                      {option.mobileLabel}
                    </button>
                  ))}
                </div>
              </div>
              <div className={styles.mobileSiteList}>
                {paging.rows.map((site) => (
                  <MobileSiteCard key={site.id} site={site} href={`${routes.sites}/${site.id}`} />
                ))}
                {filteredRows.length === 0 ? (
                  <EmptyBasket
                    title={rows.length === 0 ? "No sites yet" : "No sites match"}
                    copy={rows.length === 0 ? "Sites you add will appear here." : "Try a different search or filter."}
                  />
                ) : null}
              </div>
              <div className={styles.pageHeader}>
                <div>
                  <h1>{title}</h1>
                  <p>{subtitle}</p>
                </div>
                {canAddSite ? (
                  <button className={styles.addButton} type="button" onClick={() => setDrawerOpen(true)}>
                    <img src="/assets/dashboard/sites-plus.svg" alt="" />
                    Add site
                  </button>
                ) : null}
              </div>
              <div className={styles.filters}>
                <div className={styles.filterChips}>
                  {filterOptions.map((option) => (
                    <button
                      className={`${styles.filterChip} ${filter === option.key ? styles.filterChipActive : ""}`}
                      key={option.key}
                      type="button"
                      onClick={() => setFilter(option.key)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <span className={styles.filterSpacer} />
                <label className={styles.tableSearch}>
                  <img src="/assets/dashboard/topbar-search.svg" alt="" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search sites"
                    aria-label="Search sites"
                  />
                </label>
              </div>
              <div className={styles.tableScroll}>
                <section className={styles.tableCard}>
                  {filteredRows.length > 0 ? (
                    <div className={styles.tableHeader}>
                      <span>Site</span>
                      <span>Client</span>
                      <span>Supervisor</span>
                      <span>Evidence coverage</span>
                      <span>Open issues</span>
                      <span>Last evidence</span>
                      <span />
                    </div>
                  ) : null}
                  {paging.rows.map((site) => (
                    <SiteRow key={site.id} site={site} href={`${routes.sites}/${site.id}`} />
                  ))}
                  {filteredRows.length === 0 ? (
                    <EmptyBasket
                      title={rows.length === 0 ? "No sites yet" : "No sites match"}
                      copy={rows.length === 0 ? "Sites you add will appear here." : "Try a different search or filter."}
                    />
                  ) : null}
                </section>
              </div>
              {filteredRows.length > 0 ? <Pagination state={paging} noun="sites" /> : null}
            </>
          )}
        </div>
      </section>
      {canAddSite ? (
        <button className={styles.mobileAddButton} type="button" onClick={() => setDrawerOpen(true)}>
          <img src="/assets/dashboard/sites-plus.svg" alt="" />
          Add site
        </button>
      ) : null}
      <MobileFooter role={role} />
      {canAddSite && drawerOpen ? (
        <div className={styles.drawerLayer}>
          <button className={styles.scrim} type="button" aria-label="Close add site drawer" onClick={closeDrawer} />
          <aside className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="add-site-title">
            <header className={styles.drawerHeader}>
              <button className={styles.drawerBack} type="button" aria-label="Back to sites" onClick={closeDrawer}>
                <Icon name="chevron-left" size={20} />
              </button>
              <div className={styles.drawerHeaderCopy}>
                <h2 id="add-site-title">Add new site</h2>
                <p className={styles.drawerSubtitle}>Add a building or location your team cleans.</p>
              </div>
              <button className={styles.drawerClose} type="button" aria-label="Close drawer" onClick={closeDrawer}>
                <img src="/assets/dashboard/drawer-close.svg" alt="" />
              </button>
            </header>
            <div className={styles.drawerBody}>
              <label className={styles.formGroup}>
                <span className={styles.formLabel}>Site name</span>
                <input className={styles.field} value={siteName} onChange={(event) => setSiteName(event.target.value)} />
              </label>
              <label className={styles.formGroup}>
                <span className={styles.formLabel}>Client</span>
                <input
                  className={styles.field}
                  list="site-clients"
                  value={client}
                  onChange={(event) => setClient(event.target.value)}
                  placeholder="Choose or type a new client"
                />
                <datalist id="site-clients">
                  {(clients.data?.clients ?? []).map((item) => (
                    <option key={item.client_id} value={item.name} />
                  ))}
                </datalist>
              </label>
              <SiteLocationPicker value={location} onChange={setLocation} onError={setFormError} />
              {renderDropdown(
                "siteType",
                "Site type",
                siteType,
                ["Commercial office", "Healthcare", "Education", "Residential"],
                setSiteType,
              )}
              {renderDropdown(
                "supervisor",
                "Site supervisor",
                teamLoading
                  ? "Loading supervisors…"
                  : supervisors.length === 0
                    ? "No supervisors yet"
                    : supervisor || "Choose a supervisor",
                supervisors.map((member) => member.full_name),
                setSupervisor,
                teamLoading ? null : emptyRoleHint("supervisors"),
              )}
              <div className={`${styles.formGroup} ${styles.desktopOnlyField}`}>
                <span className={styles.formLabel}>Operatives on this site</span>
                <div className={styles.operativeList}>
                  {operatives.map((operative) => (
                    <span className={styles.operativeChip} key={operative.id}>
                      <span className={styles.operativeAvatar}>{operative.initials}</span>
                      <strong>{operative.name}</strong>
                      <button
                        type="button"
                        aria-label={`Remove ${operative.name}`}
                        onClick={() => setOperativeIds((current) => current.filter((id) => id !== operative.id))}
                      >
                        <img src="/assets/dashboard/drawer-remove.svg" alt="" />
                      </button>
                    </span>
                  ))}
                  <select
                    className={styles.field}
                    aria-label="Add operative"
                    value=""
                    disabled={operativeChoices.length === 0}
                    onChange={(event) => addOperative(event.target.value)}
                  >
                    <option value="">
                      {teamLoading ? "Loading operatives…" : operativeChoices.length === 0 ? "No operatives yet" : "Add operative…"}
                    </option>
                    {operativeChoices
                      .filter((member) => !operativeIds.includes(member.user_id))
                      .map((member) => (
                        <option key={member.user_id} value={member.user_id}>
                          {member.full_name}
                        </option>
                      ))}
                  </select>
                </div>
                {!teamLoading && operativeChoices.length === 0 ? emptyRoleHint("operatives") : null}
              </div>
              <label className={styles.formGroup}>
                <span className={styles.formLabel}>
                  <span className={styles.desktopOnlyCopy}>Access notes (optional)</span>
                  <span className={styles.mobileOnlyCopy}>Access notes</span>
                </span>
                <textarea className={styles.textarea} value={notes} onChange={(event) => setNotes(event.target.value)} />
              </label>
              <div className={`${styles.drawerAlert} ${styles.desktopOnlyField}`}>
                <img src="/assets/dashboard/drawer-shield.svg" alt="" />
                <div>
                  <strong>A site QR code is created automatically</strong>
                  <p>
                    Print it for the cleaner&apos;s cupboard. Operatives scan it to open this site and start recording — no searching on
                    their phone.
                  </p>
                </div>
              </div>
            </div>
            <footer className={styles.drawerFooter}>
              <button className={`${styles.cancelButton} ${styles.desktopOnlyField}`} type="button" onClick={closeDrawer}>
                Cancel
              </button>
              {formError ? (
                <p role="alert" style={{ color: "#b42318", margin: "0 12px 0 0", fontSize: 13 }}>
                  {formError}
                </p>
              ) : null}
              <button className={styles.saveButton} type="button" disabled={saving} onClick={() => run_in_background(saveSite())}>
                {saving ? "Saving…" : "Save site"}
              </button>
            </footer>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
