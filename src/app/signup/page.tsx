/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screen. */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import styles from "./page.module.css";

const processSteps = [
  { label: "CAPTURE", className: "capture" },
  { label: "VERIFY", className: "verify" },
  { label: "MAP", className: "map" },
  { label: "REPORT", className: "report" },
] as const;

export default function SignUpPage() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(true);
  const [showPasswords, setShowPasswords] = useState(false);
  const [formMessage, setFormMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!agreed) {
      setFormMessage("Please accept the pilot terms and privacy notice to continue.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmation = String(formData.get("confirmation") ?? "");

    if (password !== confirmation) {
      setFormMessage("Passwords do not match.");
      return;
    }

    router.push("/authenticator?mode=setup");
  };

  return (
    <div className={styles.page}>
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

      <main className={styles.formArea}>
        <div className={styles.mobileAuthHeader}>
          <Link className={styles.mobileAuthBrand} href="/" aria-label="PureHive ESG home">
            <span className={styles.brandLogo}>
              <img src="/assets/signup/logo-mark.svg" alt="" />
            </span>
            <span className={styles.mobileAuthBrandName}>PureHive ESG</span>
          </Link>
        </div>
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formHeader}>
            <h2>Create your company account</h2>
            <p>You&apos;ll be the company administrator. You can invite supervisors and operatives next.</p>
          </div>

          <div className={styles.fields}>
            <label className={styles.field} htmlFor="full-name">
              <span>Full name</span>
              <input id="full-name" name="name" type="text" placeholder="Adaeze Okafor" defaultValue="Adaeze Okafor" autoComplete="name" required />
            </label>

            <label className={styles.field} htmlFor="work-email">
              <span>Work email</span>
              <input id="work-email" name="email" type="email" placeholder="adaeze@brightwaycleaning.co.uk" defaultValue="demo.admin@purehive.test" autoComplete="email" required />
            </label>

            <label className={styles.field} htmlFor="password">
              <span>Password</span>
              <input
                id="password"
                name="password"
                type={showPasswords ? "text" : "password"}
                placeholder="••••••••••••"
                defaultValue="PureHiveDemo123!"
                minLength={8}
                autoComplete="new-password"
                required
              />
              <small>At least 8 characters, with a number</small>
            </label>

            <label className={styles.field} htmlFor="confirm-password">
              <span>Confirm password</span>
              <input
                id="confirm-password"
                name="confirmation"
                type={showPasswords ? "text" : "password"}
                placeholder="••••••••••••"
                defaultValue="PureHiveDemo123!"
                minLength={8}
                autoComplete="new-password"
                required
              />
            </label>

            <button
              className={styles.showPasswordsButton}
              type="button"
              onClick={() => setShowPasswords((current) => !current)}
            >
              {showPasswords ? "Hide passwords" : "Show passwords"}
            </button>
          </div>

          <label className={styles.termsRow} htmlFor="terms">
            <span className={styles.checkbox}>
              <input
                id="terms"
                name="terms"
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
              />
              <span className={styles.checkboxVisual} aria-hidden="true">
                <img src="/assets/signup/check.svg" alt="" />
              </span>
            </span>
            <span>I agree to the pilot terms and privacy notice. Records stay private to my company workspace.</span>
          </label>

          <button className={styles.submitButton} type="submit">
            Create account
          </button>

          {formMessage ? (
            <p className={styles.formMessage} role="status">
              {formMessage}
            </p>
          ) : null}

          <p className={styles.loginPrompt}>
            <span>Already have an account?</span>{" "}
            <Link href="/login">Log in</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
