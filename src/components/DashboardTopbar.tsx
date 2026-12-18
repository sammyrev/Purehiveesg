/* eslint-disable @next/next/no-img-element -- Shared dashboard icons are local SVG assets. */

import styles from "@/app/admin/dashboard/page.module.css";

export function DashboardTopbar({ breadcrumb, className = "" }: { breadcrumb: string; className?: string }) {
  return (
    <header className={`${styles.topbar} ${className}`}>
      <p className={styles.breadcrumb}>{breadcrumb}</p>
      <label className={styles.search}>
        <img src="/assets/dashboard/topbar-search.svg" alt="" />
        <input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" />
      </label>
      <button className={styles.notification} type="button" aria-label="Notifications">
        <img src="/assets/dashboard/topbar-bell.svg" alt="" />
      </button>
    </header>
  );
}
