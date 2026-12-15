/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screens. */
import Link from "next/link";
import styles from "@/app/signup/page.module.css";

const processSteps = [
  { label: "CAPTURE", copy: "On site", className: "capture" },
  { label: "VERIFY", copy: "Supervisor sign-off", className: "verify" },
  { label: "MAP", copy: "Contract requirements", className: "map" },
  { label: "REPORT", copy: "Client-ready proof", className: "report" },
] as const;

const coverageRows = [
  { label: "Washroom checks", states: ["done", "done", "done", "done", "done"] },
  { label: "Floor cleaning", states: ["done", "done", "done", "done", "done"] },
  { label: "Waste removal", states: ["done", "done", "partial", "done", "done"] },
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
          <div className={styles.reportCard}>
            <div className={styles.reportHeader}>
              <span className={styles.reportHeaderIcon}>
                <img src="/assets/signup/check-circle-small.svg" alt="" />
              </span>
              <span className={styles.reportHeaderCopy}>
                <strong>Client report ready</strong>
                <small>POI · 14 pages · Nov 2025</small>
              </span>
              <img className={styles.reportClock} src="/assets/signup/clock.svg" alt="" />
            </div>

            <div className={styles.coverageCard}>
              <div className={styles.coverageHeader}>
                <span>
                  <strong>Evidence coverage</strong>
                  <small>Meridian Facilities · Nov 2025</small>
                </span>
                <b>96%</b>
              </div>
              <div className={styles.coverageWeek}>
                <span />
                <span>M</span>
                <span>T</span>
                <span>W</span>
                <span>T</span>
                <span>F</span>
              </div>
              <div className={styles.coverageRows}>
                {coverageRows.map((row) => (
                  <div className={styles.coverageRow} key={row.label}>
                    <span>{row.label}</span>
                    <span className={styles.coverageChecks}>
                      {row.states.map((state, index) => (
                        <i className={state === "partial" ? styles.coveragePartial : styles.coverageDone} key={`${row.label}-${index}`}>
                          {state === "partial" ? "–" : "✓"}
                        </i>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.verifiedCard}>
              <img src="/assets/signup/check-circle.svg" alt="" />
              <span>
                <strong>Verified by supervisor</strong>
                <small>Tunde A. · 08:56</small>
              </span>
            </div>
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
                  <strong>{step.label}</strong>
                  <small>{step.copy}</small>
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
