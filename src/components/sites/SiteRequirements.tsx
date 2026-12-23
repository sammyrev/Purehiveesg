/* eslint-disable @next/next/no-img-element -- Site detail icons are local SVG exports. */
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { SiteTabs } from "./SiteTabs";
import { useResource } from "@/store/useResource";
import { useSiteRoutes, type SiteRole } from "./siteRoutes";
import type { ApiRequirementRow } from "./siteTypes";
import { useContractCoverage, type ContractCoverage } from "./useContractCoverage";
import { useSiteInfo } from "./useSiteInfo";
import baseStyles from "./SiteOverview.module.css";
import styles from "./SiteRequirements.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";

type IconName = "activity" | "alert" | "camera" | "chevron-down" | "chevron-left" | "clipboard" | "contract" | "document" | "file" | "grid" | "log" | "logout" | "message" | "settings" | "shield" | "sites" | "team";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  camera: <path d="M4 7h3l1.3-2h7.4L17 7h3v11H4V7Zm4 5.5A4 4 0 1 0 16 12.5a4 4 0 0 0-8 0Z" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  document: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  log: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  shield: <path d="m12 3 7 3v5c0 4.5-3 7.5-7 10-4-2.5-7-5.5-7-10V6l7-3Zm-3 9 2 2 4-4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={baseStyles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

type Tone = "partial" | "covered" | "missing";
const proof_tag: Record<string, { label: string; icon: IconName }> = { photo: { label: "Photo", icon: "camera" }, checklist: { label: "Checklist", icon: "clipboard" }, note: { label: "Note", icon: "log" } };
const cap = (text: string): string => { const spaced = text.replace(/_/g, " "); return spaced[0].toUpperCase() + spaced.slice(1); };

function EvidenceTag({ label, icon }: { label: string; icon: IconName }) {
  return <span className={styles.evidenceTag}><Icon name={icon} size={12} />{label}</span>;
}

/** The requirement table for one contract at this site, with this month's coverage per requirement. */
function ContractRequirements({ row, site_id, routes }: { row: ContractCoverage; site_id: string | null; routes: ReturnType<typeof useSiteRoutes>["routes"] }) {
  const list = useResource<{ requirements: ApiRequirementRow[] }>(`contract:${row.contract.contract_id}:requirements`, `/api/contracts/${row.contract.contract_id}/requirements`);
  const requirements = (list.data?.requirements ?? []).filter((item) => item.current && (!item.current.applicable_site_ids || item.current.applicable_site_ids.length === 0 || !site_id || item.current.applicable_site_ids.includes(site_id))).map((item) => {
    const current = item.current!;
    const totals = row.coverage.by_requirement?.[item.requirement_id];
    const required = totals?.required ?? 0;
    const percent = required ? Math.round(((totals?.verified ?? 0) / required) * 100) : null;
    const tone: Tone = percent === null || percent >= current.target_percent ? "covered" : percent === 0 ? "missing" : "partial";
    const evidence = current.proof_types.map((type) => proof_tag[type]).filter(Boolean);
    return {
      id: item.requirement_id, ref: item.reference, title: current.wording, category: current.category ? cap(current.category) : "", frequency: cap(current.cadence), evidence,
      appliesTo: current.applicable_site_ids ? `${current.applicable_site_ids.length} site${current.applicable_site_ids.length === 1 ? "" : "s"}` : "All sites", target: `${current.target_percent}%`,
      progress: percent === null ? "—" : `${percent}%`, tone, mobileMeta: `${cap(current.cadence)} · ${evidence.map((tag) => tag.label).join(", ")}`,
    };
  });
  const paging = usePagination(requirements, row.contract.contract_id);
  return <>
    <section className={styles.contractHeading}>
      <div className={styles.contractTitleRow}><h2>{row.contract.name}</h2><span className={styles.activePill}><i />{cap(row.contract.status)}</span></div>
      <p>{row.contract.reference} · What this contract asks you to prove, and the evidence that proves it.</p>
    </section>

    <section className={styles.requirementTable} aria-label="Contract requirements">
      <div className={styles.requirementTableHeader}><span>REF</span><span>Requirement</span><span>Frequency</span><span>Evidence required</span><span>Applies to</span><span>Target</span><span>This month</span><span aria-hidden="true" /></div>
      {requirements.length === 0 ? <EmptyBasket compact title="No requirements for this site" copy="This contract has no requirements that apply here yet." /> : null}
      {paging.rows.map((requirement) => <Link prefetch={false} className={styles.requirementTableRow} href={`${routes.siteRequirements}/${requirement.id}`} key={requirement.id}>
        <span className={styles.requirementRef}>{requirement.ref}</span>
        <span className={styles.requirementName}><strong>{requirement.title}</strong><small>{requirement.category}</small></span>
        <span>{requirement.frequency}</span>
        <span className={styles.evidenceTags}>{requirement.evidence.map((tag) => <EvidenceTag key={tag.label} {...tag} />)}</span>
        <span>{requirement.appliesTo}</span>
        <span>{requirement.target}</span>
        <span className={`${styles.progressCell} ${styles[`progress${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]}`}><i /><strong>{requirement.progress}</strong></span>
        <span className={styles.rowMenu} aria-hidden="true">›</span>
      </Link>)}
      {requirements.length > 0 ? <Pagination state={paging} noun="requirements" /> : null}
    </section>

    <section className={styles.mobileRequirements} aria-label="Contract requirements">
      {requirements.length === 0 ? <EmptyBasket compact title="No requirements for this site" /> : null}
      {paging.rows.map((requirement) => <Link prefetch={false} className={styles.mobileRequirementCard} href={`${routes.siteRequirements}/${requirement.id}`} key={requirement.id}>
        <div className={styles.mobileRequirementTop}><span className={styles.requirementRef}>{requirement.ref}</span><h3>{requirement.title}</h3><span className={`${styles.mobileStatus} ${styles[`mobileStatus${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]}`}>{requirement.tone === "partial" ? "Partial" : requirement.tone === "missing" ? "Missing" : "Covered"}</span></div>
        <p>{requirement.mobileMeta}</p>
        <strong className={`${styles.mobileProgress} ${styles[`mobileProgress${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]}`}>{requirement.progress} this month</strong>
      </Link>)}
    </section>
  </>;
}

export function SiteRequirements({ role = "admin" }: { role?: SiteRole }) {
  const { site_id, routes } = useSiteRoutes(role);
  const info = useSiteInfo(site_id);
  const cover = useContractCoverage(site_id);
  const loading = info.loading || !cover.ready;

  return <main className={baseStyles.page}>
    <AdminSidebar role={role} />

    <section className={baseStyles.main}>
      <header className={baseStyles.topbar}><p className={baseStyles.breadcrumb}>{routes.sitesLabel} / {info.name} / Contract Requirements</p><GlobalSearch className={baseStyles.globalSearch} icon="/assets/site-detail/search.svg" /><NotificationBell /></header>

      <div className={baseStyles.content}>
        {loading ? <DemoSkeleton variant="site" /> : <>
          <header className={baseStyles.mobileSiteTop}>
            <Link className={baseStyles.mobileBack} href={routes.sites} aria-label="Back to sites"><Icon name="chevron-left" size={20} /></Link>
            <h1 className={baseStyles.mobileSiteTitle}>{info.name}</h1>
            <div className={baseStyles.mobileMoreWrap}><button className={baseStyles.mobileMore} type="button" aria-label="More site options"><span aria-hidden="true">•••</span></button></div>
          </header>

          <div className={baseStyles.breadcrumbRow}><Link href={routes.sites}>{routes.sitesLabel}</Link><img src="/assets/site-detail/chevron-right.svg" alt="" /><Link href={routes.site}>{info.name}</Link><img src="/assets/site-detail/chevron-right.svg" alt="" /><span>Contract Requirements</span></div>

          <div className={baseStyles.siteHeader}>
            <Link className={baseStyles.backButton} href={routes.site} aria-label="Back to site"><Icon name="chevron-left" size={20} /></Link>
            <div className={baseStyles.siteIconTile}><img src="/assets/site-detail/building.svg" alt="" /></div>
            <div className={baseStyles.siteHeaderCopy}>
              <div className={baseStyles.siteTitleRow}><h1 className={baseStyles.desktopSiteTitle}>{info.name}</h1><div className={baseStyles.siteBadgeRow}><span className={baseStyles.activeBadge}><img src="/assets/site-detail/dot-active.svg" alt="" />{info.active ? "Active" : "Archived"}</span><span className={baseStyles.contractsBadge}><img src="/assets/site-detail/neutral-dot.svg" alt="" />{fmt_count(cover.contracts.length)} contract{cover.contracts.length === 1 ? "" : "s"}</span></div></div>
              <div className={baseStyles.siteMetaRow}><span className={baseStyles.desktopMeta}><img src="/assets/site-detail/pin.svg" alt="" />{info.address}</span><span className={baseStyles.desktopMeta}><img src="/assets/site-detail/contract.svg" alt="" />{info.client_name}</span><span className={baseStyles.mobileMeta}><img src="/assets/site-detail/pin.svg" alt="" />{info.address} · {info.client_name}</span></div>
            </div>
            <div className={baseStyles.siteActions}>{role === "admin" ? <Link className={baseStyles.secondaryButton} href={routes.site}><img src="/assets/site-detail/edit.svg" alt="" />Edit site</Link> : null}<Link className={baseStyles.primaryButton} href={`/${role}/reports/new`}><img src="/assets/site-detail/report.svg" alt="" />Generate report</Link></div>
          </div>

          <SiteTabs current="requirements" role={role} />

          {cover.rows.map((row) => <ContractRequirements key={row.contract.contract_id} row={row} site_id={site_id} routes={routes} />)}
          {cover.rows.length === 0 ? <EmptyBasket title="No requirements yet" copy="No active contract covers this site." /> : null}
        </>}
      </div>
    </section>
    <MobileFooter role={role} />
  </main>;
}
