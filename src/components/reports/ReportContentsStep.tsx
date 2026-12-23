 
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import { Suspense, type ReactNode, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { photo_value } from "./reportParams";
import shell from "@/app/admin/dashboard/page.module.css";
import { reportsRoot, type ReportRole } from "./reportRoutes";
import styles from "./ReportGenerator.module.css";

type IconName = "activity" | "alert" | "bell" | "check" | "chevron-down" | "chevron-left" | "clipboard" | "contract" | "file" | "grid" | "logout" | "message" | "settings" | "sites" | "team";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m14 5-7 7 7 7" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={shell.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const sectionOptions = [
  { label: "Summary & contract performance", description: "Coverage per requirement against KPI targets", alwaysIncluded: true },
  { label: "Operational activities completed", description: "Count and log of recorded work by requirement", alwaysIncluded: false },
  { label: "Photographic evidence", description: "Time-stamped photos with site, user and location", alwaysIncluded: false },
  { label: "Corrective actions & resolutions", description: "Issues raised, fixes and time to resolve", alwaysIncluded: false },
  { label: "Supervisor approvals", description: "Who verified each record and when", alwaysIncluded: false },
  { label: "Missing evidence & explanations", description: "Shown transparently with your reasons", alwaysIncluded: true },
] as const;
const photoOptions = ["None", "1 sample", "Up to 4", "All (appendix)"] as const;

function SummaryRow({ label, value, complete }: { label: string; value: string; complete?: boolean }) {
  return <div className={styles.summaryRow}><span className={`${styles.summaryMark} ${complete ? styles.summaryMarkComplete : ""}`}>{complete ? <Icon name="check" size={12} /> : null}</span><span className={styles.summaryCopy}><small>{label}</small><strong className={!complete ? styles.summaryMuted : ""}>{value}</strong></span></div>;
}

function compactPeriod(from: string, to: string) {
  const fromParts = from.split(" ");
  const toParts = to.split(" ");
  if (fromParts.length === 3 && toParts.length === 3 && fromParts[1] === toParts[1] && fromParts[2] === toParts[2]) return `${fromParts[0]}–${toParts[0]} ${toParts[1]} ${toParts[2]}`;
  return `${from}–${to}`;
}

function ReportContentsStepInner({ role = "admin" }: { role?: ReportRole }) {
  const reportsPath = reportsRoot(role);
  const loading = false;
  const router = useRouter();
  const search_params = useSearchParams();
  const selectedSite = search_params.get("site") ?? "All sites on a contract";
  const selectedContract = search_params.get("contract") ?? "";
  const from = search_params.get("from") ?? "";
  const to = search_params.get("to") ?? "";
  const [selectedSections, setSelectedSections] = useState(() => new Set(sectionOptions.map((section) => section.label)));
  const [photoSetting, setPhotoSetting] = useState<(typeof photoOptions)[number]>("Up to 4");
  const [notice, setNotice] = useState("");

  const toggleSection = (label: (typeof sectionOptions)[number]["label"], alwaysIncluded?: boolean) => {
    if (alwaysIncluded) return;
    setSelectedSections((current) => {
      const next = new Set(current);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
    setNotice("");
  };

  const contents_param = encodeURIComponent(JSON.stringify({
    summary: true, gaps: true, activities: selectedSections.has("Operational activities completed"), corrective_actions: selectedSections.has("Corrective actions & resolutions"),
    approvals: selectedSections.has("Supervisor approvals"), photos: selectedSections.has("Photographic evidence") ? photo_value[photoSetting] : "none",
  }));
  const contentsLabel = `${selectedSections.size} sections · ${photoSetting === "All (appendix)" ? "all photos in appendix" : photoSetting.toLowerCase() + " photos each"}`;

  return <main className={shell.page}>
    <AdminSidebar role={role} />
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Reports / Generate report</p><GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" /><NotificationBell /></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="reportSelectContents" /> : <>
          <header className={styles.mobileReportHeader}><button type="button" aria-label="Back to reporting period" onClick={() => router.push(`${reportsPath}/new/period?site=${encodeURIComponent(selectedSite)}&contract=${encodeURIComponent(selectedContract)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)}><Icon name="chevron-left" size={18} /></button><h1>Generate report</h1><span aria-hidden="true" /></header>
          <div className={styles.mobileStepProgress}><div><strong>Contents</strong><small>Step 4 of 4</small></div><div className={styles.mobileProgressBars}><i className={styles.mobileProgressActive} /><i className={styles.mobileProgressActive} /><i className={styles.mobileProgressActive} /><i className={styles.mobileProgressActive} /></div></div>
          <div className={styles.reportLayout}>
          <nav className={styles.steps} aria-label="Report setup steps">
            <div className={`${styles.step} ${styles.stepComplete}`}><span><Icon name="check" size={14} /></span><span><small>Step 1</small><strong>Site</strong></span></div>
            <div className={`${styles.step} ${styles.stepComplete}`}><span><Icon name="check" size={14} /></span><span><small>Step 2</small><strong>Contract</strong></span></div>
            <div className={`${styles.step} ${styles.stepComplete}`}><span><Icon name="check" size={14} /></span><span><small>Step 3</small><strong>Reporting period</strong></span></div>
            <div className={`${styles.step} ${styles.stepActive}`}><span>4</span><span><small>Step 4</small><strong>Report contents</strong></span></div>
          </nav>
          <section className={styles.stepBody}>
            <div className={styles.stepIntro}><h1><span className={styles.desktopCopy}>What should the report include?</span><span className={styles.mobileCopy}>What to include?</span></h1><p><span className={styles.desktopCopy}>Sections follow the order clients expect. You can preview before exporting.</span><span className={styles.mobileCopy}>Sections follow the order clients expect.</span></p></div>
            <div className={`${styles.options} ${styles.sectionOptions}`}>{sectionOptions.map((section) => {
              const selected = selectedSections.has(section.label);
              return <button className={styles.sectionOption} key={section.label} type="button" aria-pressed={selected} onClick={() => toggleSection(section.label, section.alwaysIncluded)}>
                <span className={`${styles.checkbox} ${!selected ? styles.checkboxUnchecked : ""}`}><Icon name="check" size={14} /></span>
                <span className={styles.sectionOptionCopy}><strong><span className={styles.desktopCopy}>{section.label}</span><span className={styles.mobileCopy}>{section.label.replace(" & contract performance", " & contract performance").replace("Operational activities completed", "Operational activities").replace("Corrective actions & resolutions", "Corrective actions")}</span></strong><small>{section.description}</small></span>
                {section.alwaysIncluded ? <span className={styles.sectionBadge}><i /><span className={styles.desktopCopy}>Always included</span><span className={styles.mobileCopy}>Always</span></span> : null}
              </button>;
            })}</div>
            <div className={styles.photosGroup}><strong>Photos per requirement</strong><div className={styles.photoChipRow}>{photoOptions.map((option) => <button className={`${styles.photoChip} ${photoSetting === option ? styles.photoChipActive : ""} ${option === "None" ? styles.nonePhotoChip : ""}`} key={option} type="button" aria-pressed={photoSetting === option} onClick={() => { setPhotoSetting(option); setNotice(""); }}><span className={styles.desktopCopy}>{option}</span><span className={styles.mobileCopy}>{option === "1 sample" ? "1" : option === "Up to 4" ? "Up to 4" : option === "All (appendix)" ? "All" : option}</span></button>)}</div></div>
            <div className={styles.mobileSelectedContext}><Icon name="file" size={13} />Canary Wharf · Office cleaning · Nov 2025</div>
            <div className={styles.contractActions}><button className={styles.backButton} type="button" onClick={() => router.push(`${reportsPath}/new/period?site=${encodeURIComponent(selectedSite)}&contract=${encodeURIComponent(selectedContract)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)}>Back</button><button className={styles.previewButton} type="button" onClick={() => router.push(`${reportsPath}/preview?site=${encodeURIComponent(selectedSite)}&contract=${encodeURIComponent(selectedContract)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&contents=${contents_param}`)}>Preview report</button></div>
            {notice ? <p className={styles.notice} role="status">{notice}</p> : null}
          </section>
          <aside className={styles.summary}><h2>Your report</h2><SummaryRow label="Site" value={selectedSite} complete /><SummaryRow label="Contract" value={selectedContract} complete /><SummaryRow label="Period" value={compactPeriod(from, to)} complete /><SummaryRow label="Contents" value={contentsLabel} complete /></aside>
          </div>
          <div className={styles.mobileStepFooter}><button className={styles.mobilePrimaryButton} type="button" onClick={() => router.push(`${reportsPath}/preview?site=${encodeURIComponent(selectedSite)}&contract=${encodeURIComponent(selectedContract)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&contents=${contents_param}`)}>Preview report</button></div>
        </>}
      </div>
    </section>
  </main>;
}

/** Reads the report options from the address, which needs a Suspense boundary so the server and browser render the same first paint. */
export function ReportContentsStep({ role = "admin" }: { role?: ReportRole }) {
  return <Suspense fallback={null}><ReportContentsStepInner role={role} /></Suspense>;
}
