/* eslint-disable @next/next/no-img-element -- Site detail icons are local SVG exports. */
"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import { SiteTabs } from "./SiteTabs";
import { siteRoutes, type SiteRole } from "./siteRoutes";
import baseStyles from "./SiteOverview.module.css";
import styles from "./SiteRequirements.module.css";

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

const requirements = [
  { ref: "2.1", title: "Daily washroom inspection", mobileTitle: "Daily washroom inspection", category: "Hygiene", frequency: "Daily", evidence: [{ label: "Photo", icon: "camera" as IconName }, { label: "Checklist", icon: "clipboard" as IconName }, { label: "Sign-off", icon: "shield" as IconName }], appliesTo: "2 sites", target: "100% of days", progress: "72%", tone: "partial", mobileMeta: "Daily · Photo, Checklist, Sign-off", mobileHidden: false },
  { ref: "2.2", title: "Daily floor cleaning — all levels", mobileTitle: "Daily floor cleaning", category: "Cleaning", frequency: "Daily", evidence: [{ label: "Checklist", icon: "clipboard" as IconName }], appliesTo: "2 sites", target: "100% of days", progress: "100%", tone: "covered", mobileMeta: "Daily · Checklist", mobileHidden: false },
  { ref: "2.3", title: "Daily waste removal", mobileTitle: "Daily waste removal", category: "Waste", frequency: "Daily", evidence: [{ label: "Log", icon: "log" as IconName }], appliesTo: "2 sites", target: "100% of days", progress: "100%", tone: "covered", mobileMeta: "Daily · Log", mobileHidden: true },
  { ref: "2.4", title: "Kitchen wipe-down", mobileTitle: "Kitchen wipe-down", category: "Hygiene", frequency: "Daily", evidence: [{ label: "Photo", icon: "camera" as IconName }], appliesTo: "Canary Wharf", target: "100% of days", progress: "94%", tone: "covered", mobileMeta: "Daily · Photo", mobileHidden: false },
  { ref: "3.1", title: "Weekly deep clean — kitchens", mobileTitle: "Weekly deep clean — kitchens", category: "Deep clean", frequency: "Weekly", evidence: [{ label: "Photo", icon: "camera" as IconName }, { label: "Sign-off", icon: "shield" as IconName }], appliesTo: "Canary Wharf", target: "4 per month", progress: "50%", tone: "missing", mobileMeta: "Weekly · Photo, Sign-off", mobileHidden: false },
  { ref: "3.2", title: "Monthly window cleaning (internal)", mobileTitle: "Monthly window cleaning", category: "Periodic", frequency: "Monthly", evidence: [{ label: "Photo", icon: "camera" as IconName }], appliesTo: "2 sites", target: "1 per month", progress: "100%", tone: "covered", mobileMeta: "Monthly · Photo", mobileHidden: false },
  { ref: "4.1", title: "Issues resolved within 24 h", mobileTitle: "Issues resolved within 24 h", category: "KPI", frequency: "Per issue", evidence: [{ label: "Sign-off", icon: "shield" as IconName }], appliesTo: "2 sites", target: "≥ 95%", progress: "93%", tone: "covered", mobileMeta: "Per issue · Sign-off", mobileHidden: false },
  { ref: "5.1", title: "Monthly client report", mobileTitle: "Monthly client report", category: "Reporting", frequency: "Monthly", evidence: [{ label: "Document", icon: "document" as IconName }], appliesTo: "Contract", target: "By 5th of month", progress: "100%", tone: "covered", mobileMeta: "Monthly · Document", mobileHidden: false },
] as const;

function EvidenceTag({ label, icon }: { label: string; icon: IconName }) {
  return <span className={styles.evidenceTag}><Icon name={icon} size={12} />{label}</span>;
}

export function SiteRequirements({ role = "admin" }: { role?: SiteRole }) {
  const routes = siteRoutes(role);
  const loading = useDemoLoading();

  return <main className={baseStyles.page}>
    <AdminSidebar role={role} />

    <section className={baseStyles.main}>
      <header className={baseStyles.topbar}><p className={baseStyles.breadcrumb}>{routes.sitesLabel} / Canary Wharf Tower / Contract Requirements</p><label className={baseStyles.globalSearch}><img src="/assets/site-detail/search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={baseStyles.notification} type="button" aria-label="Notifications"><img src="/assets/site-detail/bell.svg" alt="" /></button></header>

      <div className={baseStyles.content}>
        {loading ? <DemoSkeleton variant="site" /> : <>
          <header className={baseStyles.mobileSiteTop}>
            <Link className={baseStyles.mobileBack} href={routes.sites} aria-label="Back to sites"><Icon name="chevron-left" size={20} /></Link>
            <h1 className={baseStyles.mobileSiteTitle}>Canary Wharf Tower</h1>
            <div className={baseStyles.mobileMoreWrap}><button className={baseStyles.mobileMore} type="button" aria-label="More site options"><span aria-hidden="true">•••</span></button></div>
          </header>

          <div className={baseStyles.breadcrumbRow}><Link href={routes.sites}>{routes.sitesLabel}</Link><img src="/assets/site-detail/chevron-right.svg" alt="" /><Link href={routes.site}>Canary Wharf Tower</Link><img src="/assets/site-detail/chevron-right.svg" alt="" /><span>Contract Requirements</span></div>

          <div className={baseStyles.siteHeader}>
            <div className={baseStyles.siteIconTile}><img src="/assets/site-detail/building.svg" alt="" /></div>
            <div className={baseStyles.siteHeaderCopy}>
              <div className={baseStyles.siteTitleRow}><h1 className={baseStyles.desktopSiteTitle}>Canary Wharf Tower</h1><div className={baseStyles.siteBadgeRow}><span className={baseStyles.activeBadge}><img src="/assets/site-detail/dot-active.svg" alt="" />Active</span><span className={baseStyles.contractsBadge}><img src="/assets/site-detail/neutral-dot.svg" alt="" />2 contracts</span></div></div>
              <div className={baseStyles.siteMetaRow}><span className={baseStyles.desktopMeta}><img src="/assets/site-detail/pin.svg" alt="" />25 Canada Square, London E14 5LQ</span><span className={baseStyles.desktopMeta}><img src="/assets/site-detail/contract.svg" alt="" />Meridian Facilities · 2 contracts</span><span className={baseStyles.mobileMeta}><img src="/assets/site-detail/pin.svg" alt="" />25 Canada Square, E14 · Meridian Facilities</span></div>
            </div>
            <div className={baseStyles.siteActions}><button className={baseStyles.secondaryButton} type="button"><img src="/assets/site-detail/edit.svg" alt="" />Edit site</button><button className={baseStyles.primaryButton} type="button"><img src="/assets/site-detail/report.svg" alt="" />Generate report</button></div>
          </div>

          <SiteTabs current="requirements" role={role} />

          <section className={styles.contractHeading}>
            <div className={styles.contractTitleRow}><h2>Office cleaning 2025–27</h2><span className={styles.activePill}><i />Active</span></div>
            <p>What this contract asks you to prove, and the evidence that proves it.</p>
          </section>

          <section className={styles.requirementTable} aria-label="Contract requirements">
            <div className={styles.requirementTableHeader}><span>REF</span><span>Requirement</span><span>Frequency</span><span>Evidence required</span><span>Applies to</span><span>Target</span><span>This month</span><span aria-hidden="true" /></div>
            {requirements.map((requirement) => role === "supervisor" ? <Link className={styles.requirementTableRow} href={`${routes.siteRequirements}/${requirement.ref.replace(".", "-")}`} key={requirement.ref}>
              <span className={styles.requirementRef}>{requirement.ref}</span>
              <span className={styles.requirementName}><strong>{requirement.title}</strong><small>{requirement.category}</small></span>
              <span>{requirement.frequency}</span>
              <span className={styles.evidenceTags}>{requirement.evidence.map((tag) => <EvidenceTag key={tag.label} {...tag} />)}</span>
              <span>{requirement.appliesTo}</span>
              <span>{requirement.target}</span>
              <span className={`${styles.progressCell} ${styles[`progress${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]}`}><i /><strong>{requirement.progress}</strong></span>
              <span className={styles.rowMenu} aria-hidden="true">•••</span>
            </Link> : <div className={styles.requirementTableRow} key={requirement.ref}>
              <span className={styles.requirementRef}>{requirement.ref}</span>
              <span className={styles.requirementName}><strong>{requirement.title}</strong><small>{requirement.category}</small></span>
              <span>{requirement.frequency}</span>
              <span className={styles.evidenceTags}>{requirement.evidence.map((tag) => <EvidenceTag key={tag.label} {...tag} />)}</span>
              <span>{requirement.appliesTo}</span>
              <span>{requirement.target}</span>
              <span className={`${styles.progressCell} ${styles[`progress${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]}`}><i /><strong>{requirement.progress}</strong></span>
              <button className={styles.rowMenu} type="button" aria-label={`More options for ${requirement.title}`}>•••</button>
            </div>)}
          </section>

          <section className={styles.mobileRequirements} aria-label="Contract requirements">
            {requirements.map((requirement) => role === "supervisor" ? <Link className={`${styles.mobileRequirementCard} ${requirement.mobileHidden ? styles.mobileHidden : ""}`} href={`${routes.siteRequirements}/${requirement.ref.replace(".", "-")}`} key={requirement.ref}>
              <div className={styles.mobileRequirementTop}><span className={styles.requirementRef}>{requirement.ref}</span><h3>{requirement.mobileTitle}</h3><span className={`${styles.mobileStatus} ${styles[`mobileStatus${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]}`}>{requirement.tone === "partial" ? "Partial" : requirement.tone === "missing" ? "Missing" : "Covered"}</span></div>
              <p>{requirement.mobileMeta}</p>
              <strong className={`${styles.mobileProgress} ${styles[`mobileProgress${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]}`}>{requirement.progress} this month</strong>
            </Link> : <article className={`${styles.mobileRequirementCard} ${requirement.mobileHidden ? styles.mobileHidden : ""}`} key={requirement.ref}>
              <div className={styles.mobileRequirementTop}><span className={styles.requirementRef}>{requirement.ref}</span><h3>{requirement.mobileTitle}</h3><span className={`${styles.mobileStatus} ${styles[`mobileStatus${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]}`}>{requirement.tone === "partial" ? "Partial" : requirement.tone === "missing" ? "Missing" : "Covered"}</span></div>
              <p>{requirement.mobileMeta}</p>
              <strong className={`${styles.mobileProgress} ${styles[`mobileProgress${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]}`}>{requirement.progress} this month</strong>
            </article>)}
          </section>
        </>}
      </div>
    </section>
    <MobileFooter role={role} />
  </main>;
}
