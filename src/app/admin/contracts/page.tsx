/* eslint-disable @next/next/no-img-element -- The app shell uses local Figma-exported SVG assets. */
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { query_string, useResource } from "@/store/useResource";
import shell from "../dashboard/page.module.css";
import styles from "./page.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";

type IconName = "activity" | "alert" | "bell" | "check-circle" | "chevron-down" | "clipboard" | "contract" | "file" | "grid" | "logout" | "message" | "more" | "plus" | "search" | "settings" | "sites" | "team";
type ContractStatus = "active" | "draft" | "ended";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  "check-circle": <path d="M20 11.2A8 8 0 1 1 17.6 5M20 4v6h-6m-8 2 4 4 7-8" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="2.4" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={shell.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

type ApiContract = { contract_id: string; reference: string; name: string; status: string; client: { name: string } | null; next_report_due: { due_date: string } | null; site_count: number; requirement_count: number };
type CoverageRow = { contract_id: string; coverage_percent: number | null; missing: number; affected_requirements: number };

/** The card for a server contract, with this month's coverage from the dashboard numbers. */
const to_card = (contract: ApiContract, coverage: CoverageRow | undefined) => {
  const percent = coverage?.coverage_percent ?? 0;
  const status: ContractStatus = contract.status === "draft" ? "draft" : "active";
  const missing = status === "draft" ? "Draft — add requirements to start tracking" : !coverage || coverage.coverage_percent === null ? "Nothing required yet this month" : coverage.missing === 0 ? "All requirements evidenced" : `${fmt_count(coverage.affected_requirements)} requirement${coverage.affected_requirements === 1 ? "" : "s"} missing evidence`;
  return { id: contract.contract_id, ref: contract.reference, name: contract.name, client: contract.client?.name ?? "", sites: contract.site_count, requirements: contract.requirement_count, nextReport: contract.next_report_due ? contract.next_report_due.due_date.slice(5).replace("-", "/") : "—", coverage: Math.round(percent), missing, status };
};
type CardContract = ReturnType<typeof to_card>;

const filterOptions: Array<{ key: "active" | "draft" | "ended"; label: string }> = [
  { key: "active", label: "Active" },
  { key: "draft", label: "Draft" },
  { key: "ended", label: "Ended" },
];

function ContractCard({ contract }: { contract: CardContract }) {
  const complete = contract.coverage >= 95;
  return <Link className={styles.contractCard} href={`/admin/contracts/${contract.id}`} aria-label={`Open ${contract.name} contract`}>
    <div className={styles.contractHeader}>
      <span className={styles.contractIcon}><img src="/assets/site-detail/contract.svg" alt="" /></span>
      <span className={styles.contractTitle}><strong>{contract.name}</strong><small>{contract.client} · {contract.ref}</small></span>
      <span className={`${styles.statusBadge} ${contract.status === "draft" ? styles.statusDraft : styles.statusActive}`}><i />{contract.status === "draft" ? "Draft" : "Active"}</span>
    </div>
    <div className={styles.contractStats}><span><small>Sites</small><strong>{fmt_count(contract.sites)}</strong></span><span><small>Requirements</small><strong>{fmt_count(contract.requirements)}</strong></span><span><small>Next report</small><strong>{contract.nextReport}</strong></span></div>
    <div className={styles.coverage}><div><small>Evidence coverage · this month</small><strong>{contract.coverage}%</strong></div><span className={styles.progressTrack}><i className={contract.coverage === 0 ? styles.progressDanger : complete ? styles.progressSuccess : styles.progressWarning} style={{ width: `${Math.max(contract.coverage, contract.coverage === 0 ? 1 : 0)}%` }} /></span></div>
    <div className={`${styles.contractNotice} ${complete ? styles.noticeSuccess : contract.status === "draft" ? styles.noticeDraft : styles.noticeDanger}`}><Icon name={complete ? "check-circle" : "alert"} size={16} /><span>{contract.missing}</span></div>
  </Link>;
}

function MobileContractCard({ contract }: { contract: CardContract }) {
  const complete = contract.coverage >= 95;
  return <Link className={styles.mobileContractCard} href={`/admin/contracts/${contract.id}`} aria-label={`Open ${contract.name} contract`}>
    <div className={styles.mobileContractHeader}>
      <span className={styles.mobileContractIcon}><img src="/assets/site-detail/contract.svg" alt="" /></span>
      <span className={styles.mobileContractTitle}><strong>{contract.name}</strong><small>{contract.client} · {fmt_count(contract.sites)} {contract.sites === 1 ? "site" : "sites"}</small></span>
      <span className={`${styles.statusBadge} ${contract.status === "draft" ? styles.statusDraft : styles.statusActive}`}><i />{contract.status === "draft" ? "Draft" : "Active"}</span>
    </div>
    <div className={styles.mobileCoverage}><span className={styles.progressTrack}><i className={contract.coverage === 0 ? styles.progressDanger : complete ? styles.progressSuccess : styles.progressWarning} style={{ width: `${Math.max(contract.coverage, contract.coverage === 0 ? 1 : 0)}%` }} /></span><strong>{contract.coverage}%</strong></div>
    <div className={`${styles.contractNotice} ${complete ? styles.noticeSuccess : contract.status === "draft" ? styles.noticeDraft : styles.noticeDanger}`}><Icon name={complete ? "check-circle" : "alert"} size={14} /><span>{contract.missing}</span></div>
  </Link>;
}

/** The grid shows 3 cards per row, so pages hold whole rows. */
const contract_page_sizes = [12, 24, 48, 96];

export default function ContractsPage() {
  const dash = useResource<{ coverage: { by_contract: CoverageRow[] } }>("dashboard:me", "/api/dashboard");
  const [filter, setFilter] = useState<"all" | "active" | "draft" | "ended">("all");
  const [query, setQuery] = useState("");
  const server_status = filter === "all" ? "active" : filter;
  const list = useResource<{ contracts: ApiContract[] }>(`contracts:list:${server_status}`, `/api/contracts${query_string({ status: server_status, page_size: 100 })}`);
  const loading = list.loading && !list.data;
  const activeCount = useResource<{ pagination: { total: number } }>("contracts:count:active", "/api/contracts?status=active&page_size=1");
  const draftCount = useResource<{ pagination: { total: number } }>("contracts:count:draft", "/api/contracts?status=draft&page_size=1");
  const endedCount = useResource<{ pagination: { total: number } }>("contracts:count:ended", "/api/contracts?status=ended&page_size=1");
  const statusTotals: Record<"active" | "draft" | "ended", number | undefined> = {
    active: activeCount.data?.pagination.total,
    draft: draftCount.data?.pagination.total,
    ended: endedCount.data?.pagination.total,
  };
  const filterLabel = (option: { key: "active" | "draft" | "ended"; label: string }) => {
    const total = statusTotals[option.key];
    return total === undefined ? option.label : `${option.label} · ${fmt_count(total)}`;
  };
  const contracts = useMemo(() => (list.data?.contracts ?? []).map((contract) => to_card(contract, dash.data?.coverage.by_contract.find((row) => row.contract_id === contract.contract_id))), [list.data, dash.data]);
  const visibleContracts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return contracts.filter((contract) => !normalizedQuery || [contract.name, contract.client, contract.ref].some((value) => value.toLowerCase().includes(normalizedQuery)));
  }, [contracts, query]);
  const paging = usePagination(visibleContracts, `${filter}|${query}`, contract_page_sizes);
  const emptyState = contracts.length === 0
    ? <EmptyBasket className={styles.emptyState} title="No contracts yet" copy="Add a client contract to set the evidence each site needs and track coverage against it." />
    : <EmptyBasket className={styles.emptyState} title="No contracts match" copy="Try a different search or filter." action={<button className={styles.secondaryButton} type="button" onClick={() => setQuery("")}>Clear search</button>} />;

  return <main className={shell.page}>
    <AdminSidebar />
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Contracts</p><GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" /><NotificationBell /></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="contracts" /> : <>
          <header className={styles.mobileContractsHeader}>
            <span className={styles.mobileHeaderSpacer} aria-hidden="true" />
            <h1>Contracts</h1>
            <button type="button" aria-label="More contract options"><Icon name="more" size={20} /></button>
          </header>
          <div className={styles.mobileContractControls}>
            <div className={styles.mobileFilterChips}>{filterOptions.map((option) => <button className={`${styles.filterChip} ${(filter === "all" ? option.key === "active" : filter === option.key) ? styles.filterChipActive : ""}`} key={option.key} type="button" onClick={() => setFilter((current) => current === option.key ? "all" : option.key)}>{filterLabel(option)}</button>)}</div>
          </div>
          <div className={styles.mobileContractList}>{paging.rows.map((contract) => <MobileContractCard contract={contract} key={contract.id} />)}{visibleContracts.length === 0 ? emptyState : null}</div>
          <div className={styles.pageHeader}><div><h1>Contracts</h1><p>Client contracts and the evidence each one requires.</p></div><Link className={styles.primaryButton} href="/admin/contracts/new"><Icon name="plus" size={18} />New contract</Link></div>
          <div className={styles.filters}><div className={styles.filterChips}>{filterOptions.map((option) => <button className={`${styles.filterChip} ${(filter === "all" ? option.key === "active" : filter === option.key) ? styles.filterChipActive : ""}`} key={option.key} type="button" onClick={() => setFilter((current) => current === option.key ? "all" : option.key)}>{filterLabel(option)}</button>)}</div><span className={styles.filterSpacer} /><label className={styles.contractSearch}><Icon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search contracts" aria-label="Search contracts" /></label></div>
          <div className={styles.contractGrid}>{paging.rows.map((contract) => <ContractCard contract={contract} key={contract.id} />)}{visibleContracts.length === 0 ? emptyState : null}</div>
          {visibleContracts.length > 0 ? <Pagination state={paging} noun="contracts" /> : null}
        </>}
      </div>
    </section>
    <Link className={styles.mobileNewContract} href="/admin/contracts/new"><Icon name="plus" size={18} />New contract</Link>
    <MobileFooter />
  </main>;
}
