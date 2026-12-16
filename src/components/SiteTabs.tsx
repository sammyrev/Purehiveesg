import Link from "next/link";
import styles from "./SiteTabs.module.css";

export type SiteTab = "overview" | "evidence" | "issues" | "requirements";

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
      {current === "issues" ? (
        <button className={styles.tabActive} type="button" aria-current="page">
          <span className={styles.desktopLabel}>Issues (2)</span>
          <span className={styles.mobileLabel}>Issues 2</span>
        </button>
      ) : (
        <Link className={styles.tab} href="/admin/sites/canary-wharf-tower/issues">
          <span className={styles.desktopLabel}>Issues (2)</span>
          <span className={styles.mobileLabel}>Issues 2</span>
        </Link>
      )}
      {current === "requirements" ? (
        <button className={styles.tabActive} type="button" aria-current="page">
          <span className={styles.desktopLabel}>Contract requirements (8)</span>
          <span className={styles.mobileLabel}>Reqs 8</span>
        </button>
      ) : (
        <Link className={styles.tab} href="/admin/sites/canary-wharf-tower/requirements">
          <span className={styles.desktopLabel}>Contract requirements (8)</span>
          <span className={styles.mobileLabel}>Reqs 8</span>
        </Link>
      )}
    </nav>
  );
}
