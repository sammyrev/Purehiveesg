/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screens. */
import Link from "next/link";
import styles from "@/app/signup/page.module.css";

const processSteps = [
  { label: "CAPTURE", className: "capture" },
  { label: "VERIFY", className: "verify" },
  { label: "MAP", className: "map" },
  { label: "REPORT", className: "report" },
] as const;

export default function AuthBrandPanel() {
  return (
    <aside className={styles.brandPanel} aria-label="PureHive ESG overview">
      <Link className={styles.brandHeader} href="/" aria-label="PureHive ESG home">
        <span className={styles.brandLogo}>
          <img src="/assets/signup/logo-mark.svg" alt="" />
        </span>
        <span className={styles.brandName}>PureHive ESG</span>
      </Link>

      <div className={styles.brandContent}>
        <div className={styles.illustration} aria-hidden="true">
          <div className={styles.evidenceCard}>
            <div className={styles.evidenceRow}>
              <div className={styles.evidencePhoto}>
                <img src="/assets/signup/evidence-icon.svg" alt="" />
              </div>
              <div className={styles.evidenceDetails}>
                <strong>Washroom inspection</strong>
                <span>Block A, Level 2 · 08:42 · J. Bello</span>
              </div>
            </div>
            <div className={styles.badgeRow}>
              <span className={`${styles.badge} ${styles.verifiedBadge}`}>
                <img src="/assets/signup/dot-verified.svg" alt="" />
                Verified
              </span>
              <span className={`${styles.badge} ${styles.contractBadge}`}>
                <img src="/assets/signup/dot-contract.svg" alt="" />
                Contract: Daily washroom check
              </span>
            </div>
          </div>

          <div className={styles.coverageCard}>
            <span className={styles.coverageLabel}>Evidence coverage · Nov</span>
            <strong className={styles.coverageValue}>96%</strong>
            <span className={styles.progressTrack}>
              <span className={styles.progressValue} />
            </span>
          </div>
        </div>

        <div className={styles.brandCopy}>
          <h1>
            Prove the work.
            <br />
            Protect the contract.
          </h1>
          <p>
            Capture evidence on site, verify it, map it to contract requirements and send clients a report they can trust.
          </p>
          <div className={styles.processRow}>
            {processSteps.map((step, index) => (
              <span className={styles.processItem} key={step.label}>
                <span className={`${styles.processPill} ${styles[step.className]}`}>
                  {step.label}
                </span>
                {index < processSteps.length - 1 ? (
                  <img src="/assets/signup/arrow-right.svg" alt="" />
                ) : null}
              </span>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

export function MobileAuthHeader() {
  return (
    <div className={styles.mobileAuthHeader}>
      <Link className={styles.mobileAuthBrand} href="/" aria-label="PureHive ESG home">
        <span className={styles.brandLogo}>
          <img src="/assets/signup/logo-mark.svg" alt="" />
        </span>
        <span className={styles.mobileAuthBrandName}>PureHive ESG</span>
      </Link>
    </div>
  );
}
