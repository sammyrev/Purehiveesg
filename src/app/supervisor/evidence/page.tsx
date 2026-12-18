/* eslint-disable @next/next/no-img-element -- local dashboard assets are used for evidence thumbnails and icons. */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import styles from "./page.module.css";

type IconName = "check" | "chevron-down" | "chevron-left" | "more";

const iconPaths: Record<IconName, ReactNode> = {
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  more: <><circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" /></>,
};

function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

type QueueSite = "Canary Wharf" | "One Riverside" | "Kingsway" | "Elm Court";

type QueueRow = {
  id: string;
  title: string;
  site: string;
  siteKey: QueueSite;
  detail: string;
  mobileDetail: string;
  mapped: string;
  person: string;
  initials: string;
  time: string;
  age: number;
  photoSrc: string;
};

// `age` is the list position used by "Oldest first" (matches the Figma order).
const queue: QueueRow[] = [
  { id: "ev-20481", title: "Washroom inspection — L2", site: "Canary Wharf Tower", siteKey: "Canary Wharf", detail: "4 photos · 7/8", mobileDetail: "4 photos · 7/8", mapped: "Daily washroom inspection", person: "Joseph Bello", initials: "JB", time: "Today 08:42", age: 1, photoSrc: "/assets/dashboard/review-washroom.png" },
  { id: "ev-20482", title: "Spill cleared — lobby", site: "One Riverside", siteKey: "One Riverside", detail: "2 photos", mobileDetail: "2 photos", mapped: "Reactive cleaning", person: "Grace Kowalski", initials: "GK", time: "Today 07:15", age: 2, photoSrc: "/assets/dashboard/review-lobby.png" },
  { id: "ev-20483", title: "Kitchen deep clean — L6", site: "Canary Wharf Tower", siteKey: "Canary Wharf", detail: "6 photos", mobileDetail: "6 photos", mapped: "Not mapped", person: "Grace Kowalski", initials: "GK", time: "Fri 16:20", age: 3, photoSrc: "/assets/dashboard/review-lobby.png" },
  { id: "ev-20484", title: "Bins emptied — Block C", site: "Elm Court Housing", siteKey: "Elm Court", detail: "2 photos", mobileDetail: "2 photos", mapped: "Daily waste removal", person: "Marcus Reid", initials: "MR", time: "Fri 15:02", age: 4, photoSrc: "/assets/dashboard/review-waste-station.png" },
  { id: "ev-20485", title: "Glass partitions polished", site: "Kingsway Offices", siteKey: "Kingsway", detail: "3 photos", mobileDetail: "3 photos", mapped: "Not mapped", person: "Grace Kowalski", initials: "GK", time: "Thu 11:30", age: 5, photoSrc: "/assets/dashboard/review-lobby.png" },
];

const siteFilters: Array<{ key: "all" | QueueSite; label: string; mobileLabel: string; total: number }> = [
  { key: "all", label: "All my sites", mobileLabel: "All", total: 18 },
  { key: "Canary Wharf", label: "Canary Wharf", mobileLabel: "Canary Wharf", total: 8 },
  { key: "One Riverside", label: "One Riverside", mobileLabel: "One Riverside", total: 5 },
  { key: "Kingsway", label: "Kingsway", mobileLabel: "Kingsway", total: 3 },
  { key: "Elm Court", label: "Elm Court", mobileLabel: "Elm Court", total: 2 },
];

const NOT_MAPPED_TOTAL = 3;
const sortOptions = ["Oldest first", "Newest first"] as const;
type SortOption = (typeof sortOptions)[number];

export default function SupervisorVerifyEvidencePage() {
  const loading = useDemoLoading();
  const [siteFilter, setSiteFilter] = useState<"all" | QueueSite>("all");
  const [notMappedOnly, setNotMappedOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>("Oldest first");
  const [sortOpen, setSortOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [handled, setHandled] = useState<string[]>([]);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && sortRef.current?.contains(target)) return;
      setSortOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSortOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [sortOpen]);

  const remaining = useMemo(() => queue.filter((row) => !handled.includes(row.id)), [handled]);
  const waitingTotal = 18 - handled.length;

  const rows = useMemo(() => {
    const filtered = remaining.filter((row) => (siteFilter === "all" || row.siteKey === siteFilter) && (!notMappedOnly || row.mapped === "Not mapped"));
    return [...filtered].sort((a, b) => (sort === "Oldest first" ? a.age - b.age : b.age - a.age));
  }, [remaining, siteFilter, notMappedOnly, sort]);

  const countFor = (key: "all" | QueueSite, total: number) => total - handled.filter((id) => key === "all" || queue.find((row) => row.id === id)?.siteKey === key).length;
  const notMappedCount = NOT_MAPPED_TOTAL - handled.filter((id) => queue.find((row) => row.id === id)?.mapped === "Not mapped").length;

  const visibleSelected = rows.filter((row) => selected.includes(row.id)).map((row) => row.id);

  const resolve = (ids: string[]) => {
    setHandled((current) => [...current, ...ids.filter((id) => !current.includes(id))]);
    setSelected((current) => current.filter((id) => !ids.includes(id)));
  };
  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return <main className={styles.page}>
    <AdminSidebar role="supervisor" />

    <section className={styles.main}>
      <header className={styles.topbar}><p className={styles.breadcrumb}>Verify evidence</p><label className={styles.globalSearch}><img src="/assets/site-detail/search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={styles.notification} type="button" aria-label="Notifications"><img src="/assets/site-detail/bell.svg" alt="" /></button></header>

      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="evidence" /> : <>
          <header className={styles.mobileHeader}><Link className={styles.mobileBack} href="/supervisor/dashboard" aria-label="Back to dashboard"><Icon name="chevron-left" size={20} /></Link><h1>Verify evidence</h1><button type="button" aria-label="More options"><Icon name="more" size={20} /></button></header>

          <div className={styles.pageHeader}>
            <div><h1>Verify evidence</h1><p>{waitingTotal} records waiting · {sort === "Oldest first" ? "oldest" : "newest"} first. Approved records count towards contract requirements.</p></div>
            <div className={styles.sortPicker} ref={sortRef}>
              <button className={styles.sortButton} type="button" aria-haspopup="listbox" aria-expanded={sortOpen} onClick={() => setSortOpen((open) => !open)}>{sort}<Icon name="chevron-down" size={14} /></button>
              {sortOpen ? <div className={styles.sortMenu} role="listbox">{sortOptions.map((option) => <button key={option} type="button" role="option" aria-selected={option === sort} onClick={() => { setSort(option); setSortOpen(false); }}>{option}</button>)}</div> : null}
            </div>
          </div>

          <div className={styles.filterRow}>
            <div className={styles.siteChips}>
              {siteFilters.map((filter) => <button className={`${styles.chip} ${siteFilter === filter.key ? styles.chipActive : ""}`} key={filter.key} type="button" aria-pressed={siteFilter === filter.key} onClick={() => setSiteFilter(filter.key)}><span className={styles.desktopOnly}>{filter.label}</span><span className={styles.mobileOnly}>{filter.mobileLabel}</span> · {countFor(filter.key, filter.total)}</button>)}
              <button className={`${styles.chip} ${styles.mobileOnly} ${notMappedOnly ? styles.chipActive : ""}`} type="button" aria-pressed={notMappedOnly} onClick={() => setNotMappedOnly((on) => !on)}>Not mapped · {notMappedCount}</button>
            </div>
            <button className={`${styles.chip} ${styles.notMappedChip} ${notMappedOnly ? styles.chipActive : ""}`} type="button" aria-pressed={notMappedOnly} onClick={() => setNotMappedOnly((on) => !on)}>Not mapped · {notMappedCount}</button>
          </div>

          {visibleSelected.length > 0 ? <div className={styles.bulkBar} role="region" aria-label="Bulk actions">
            <label className={styles.bulkSelect}><input className={styles.checkbox} type="checkbox" checked onChange={() => setSelected([])} aria-label="Clear selection" /><span>{visibleSelected.length} selected</span></label>
            <div className={styles.bulkActions}>
              <button className={styles.bulkReject} type="button" onClick={() => resolve(visibleSelected)}>Reject</button>
              <button className={styles.bulkApprove} type="button" onClick={() => resolve(visibleSelected)}><Icon name="check" size={14} />Approve {visibleSelected.length}</button>
            </div>
          </div> : null}

          <section className={styles.list} aria-label="Evidence awaiting verification">
            {rows.map((row) => {
              const isSelected = selected.includes(row.id);
              return <article className={`${styles.row} ${isSelected ? styles.rowSelected : ""}`} key={row.id}>
                <input className={`${styles.checkbox} ${styles.rowCheckbox}`} type="checkbox" checked={isSelected} onChange={() => toggle(row.id)} aria-label={`Select ${row.title}`} />
                <Link className={styles.record} href={`/supervisor/evidence/${row.id}`}>
                  <span className={styles.photo}><img src={row.photoSrc} alt={`${row.title} evidence`} /></span>
                  <span className={styles.recordCopy}>
                    <strong>{row.title}</strong>
                    <small className={styles.desktopOnly}>{row.site} · {row.detail}</small>
                    <small className={styles.mobileOnly}>{row.site} · {row.time}</small>
                    <small className={styles.mobileOnly}>{row.person} · {row.mobileDetail}</small>
                    <span className={`${styles.badge} ${row.mapped === "Not mapped" ? styles.badgeNotMapped : styles.badgeMapped}`}><img src={`/assets/site-detail/${row.mapped === "Not mapped" ? "neutral-dot.svg" : "evidence-tag-dot.svg"}`} alt="" />{row.mapped}</span>
                  </span>
                </Link>
                <span className={styles.person}><span className={styles.avatar}>{row.initials}</span>{row.person}</span>
                <span className={styles.time}>{row.time}</span>
                <span className={styles.actions}>
                  <button className={styles.rejectButton} type="button" onClick={() => resolve([row.id])}>Reject</button>
                  <button className={styles.approveButton} type="button" onClick={() => resolve([row.id])}><Icon name="check" size={14} />Approve</button>
                </span>
              </article>;
            })}
            {rows.length === 0 ? <div className={styles.emptyState}>{remaining.length === 0 ? "All caught up — nothing left to verify." : "No records match this filter."}</div> : null}
          </section>
        </>}
      </div>
    </section>

    <MobileFooter role="supervisor" />
  </main>;
}
