 
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import { Suspense, type ReactNode, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useResource } from "@/store/useResource";
import shell from "@/app/admin/dashboard/page.module.css";
import { reportsRoot, type ReportRole } from "./reportRoutes";
import styles from "./ReportGenerator.module.css";
import { fmt_count } from "@/lib/format";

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

type ApiContract = { contract_id: string; reference: string; name: string; client: { name: string } | null; requirement_count: number; reporting_cadence: string };

function SummaryRow({ label, value, complete }: { label: string; value: string; complete?: boolean }) {
  return <div className={styles.summaryRow}><span className={`${styles.summaryMark} ${complete ? styles.summaryMarkComplete : ""}`}>{complete ? <Icon name="check" size={12} /> : null}</span><span className={styles.summaryCopy}><small>{label}</small><strong className={!complete ? styles.summaryMuted : ""}>{value}</strong></span></div>;
}

function ReportContractStepInner({ role = "admin" }: { role?: ReportRole }) {
  const reportsPath = reportsRoot(role);
  const contract_list = useResource<{ contracts: ApiContract[] }>("contracts:list:active", "/api/contracts?status=active&page_size=100");
  const loading = contract_list.loading && !contract_list.data;
  const contractOptions = (contract_list.data?.contracts ?? []).map((contract) => ({ name: contract.name, detail: `${contract.client?.name ?? ""} · ${contract.reference} · ${fmt_count(contract.requirement_count)} requirements · ${contract.reporting_cadence} reports` }));
  const router = useRouter();
  const search_params = useSearchParams();
  const selectedSite = search_params.get("site") ?? "All sites on a contract";
  const [chosen_contract, setSelectedContract] = useState<string | null>(null);
  const selectedContract = chosen_contract ?? contractOptions[0]?.name ?? "";
  const [notice, setNotice] = useState("");

  const continueToNextStep = () => {
    router.push(`${reportsPath}/new/period?site=${encodeURIComponent(selectedSite)}&contract=${encodeURIComponent(selectedContract)}`);
  };

  return <main className={shell.page}>
    <AdminSidebar role={role} />
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Reports / Generate report</p><GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" /><NotificationBell /></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="reportSelectContract" /> : <>
          <header className={styles.mobileReportHeader}><button type="button" aria-label="Back to site selection" onClick={() => router.push(`${reportsPath}/new?site=${encodeURIComponent(selectedSite)}`)}><Icon name="chevron-left" size={18} /></button><h1>Generate report</h1><span aria-hidden="true" /></header>
          <div className={styles.mobileStepProgress}><div><strong>Contract</strong><small>Step 2 of 4</small></div><div className={styles.mobileProgressBars}><i className={styles.mobileProgressActive} /><i className={styles.mobileProgressActive} /><i /><i /></div></div>
          <div className={styles.reportLayout}>
          <nav className={styles.steps} aria-label="Report setup steps">
            <div className={styles.step + " " + styles.stepComplete}><span><Icon name="check" size={14} /></span><span><small>Step 1</small><strong>Site</strong></span></div>
            <div className={`${styles.step} ${styles.stepActive}`}><span>2</span><span><small>Step 2</small><strong>Contract</strong></span></div>
            <div className={styles.step}><span>3</span><span><small>Step 3</small><strong>Reporting period</strong></span></div>
            <div className={styles.step}><span>4</span><span><small>Step 4</small><strong>Report contents</strong></span></div>
          </nav>
          <section className={styles.stepBody}>
            <div className={styles.stepIntro}><h1><span className={styles.desktopCopy}>Which contract are you reporting against?</span><span className={styles.mobileCopy}>Which contract?</span></h1><p><span className={styles.desktopCopy}>The report is structured around this contract&apos;s requirements.</span><span className={styles.mobileCopy}>The report follows this contract&apos;s requirements.</span></p></div>
            <div className={styles.options} role="radiogroup" aria-label="Report contract">
              {contractOptions.map((contract) => <button className={`${styles.option} ${selectedContract === contract.name ? styles.optionSelected : ""}`} key={contract.name} type="button" role="radio" aria-checked={selectedContract === contract.name} onClick={() => { setSelectedContract(contract.name); setNotice(""); }}><span className={`${styles.radio} ${selectedContract === contract.name ? styles.radioSelected : ""}`}>{selectedContract === contract.name ? <i /> : null}</span><span className={styles.optionCopy}><strong>{contract.name}</strong><small><span className={styles.desktopCopy}>{contract.detail}</span><span className={styles.mobileCopy}>{contract.name === "Office cleaning 2025–27" ? "MF-2025-014 · 8 requirements" : "MF-2025-022 · 3 requirements"}</span></small></span></button>)}
            </div>
            <div className={styles.mobileSelectedContext}><Icon name="file" size={13} />{selectedSite}</div>
            <div className={styles.contractActions}><button className={styles.backButton} type="button" onClick={() => router.push(`${reportsPath}/new?site=${encodeURIComponent(selectedSite)}`)}>Back</button><button className={styles.continueButton} type="button" onClick={continueToNextStep}>Continue</button></div>
            {notice ? <p className={styles.notice} role="status">{notice}</p> : null}
          </section>
          <aside className={styles.summary}><h2>Your report</h2><SummaryRow label="Site" value={selectedSite} complete /><SummaryRow label="Contract" value={selectedContract} complete /><SummaryRow label="Period" value="Not chosen" /><SummaryRow label="Contents" value="Not chosen" /></aside>
          </div>
          <div className={styles.mobileStepFooter}><button className={styles.mobilePrimaryButton} type="button" onClick={continueToNextStep}>Continue</button></div>
        </>}
      </div>
    </section>
  </main>;
}

/** Reads the report options from the address, which needs a Suspense boundary so the server and browser render the same first paint. */
export function ReportContractStep({ role = "admin" }: { role?: ReportRole }) {
  return <Suspense fallback={null}><ReportContractStepInner role={role} /></Suspense>;
}
