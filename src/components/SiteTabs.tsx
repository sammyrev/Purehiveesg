import Link from "next/link";
import styles from "./SiteTabs.module.css";

export type SiteTab = "overview" | "evidence";

export function SiteTabs({ current }: { current: SiteTab }) {
  return (
    <nav className={styles.tabs} aria-label="Site sections">
      {current === "overview" ? (
        <button className={styles.tabActive} type="button" aria-current="page">
          Overview
        </button>
      ) : (
        <Link className={styles.tab} href="/admin/sites/canary-wharf-tower">
          Overview
        </Link>
      )}
      {current === "evidence" ? (
        <button className={styles.tabActive} type="button" aria-current="page">
          <span className={styles.desktopLabel}>Evidence (126)</span>
          <span className={styles.mobileLabel}>Evidence 126</span>
        </button>
      ) : (
        <Link className={styles.tab} href="/admin/sites/canary-wharf-tower/evidence">
          <span className={styles.desktopLabel}>Evidence (126)</span>
          <span className={styles.mobileLabel}>Evidence 126</span>
        </Link>
      )}
      <button className={styles.tab} type="button">
        <span className={styles.desktopLabel}>Issues (2)</span>
        <span className={styles.mobileLabel}>Issues 2</span>
      </button>
      <button className={styles.tab} type="button">
        <span className={styles.desktopLabel}>Contract requirements (8)</span>
        <span className={styles.mobileLabel}>Requirements</span>
      </button>
    </nav>
  );
}
