/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screen. */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MobileAuthHeader } from "@/components/AuthBrandPanel";
import authStyles from "./page.module.css";
import sharedStyles from "../signup/page.module.css";

const processSteps = [
  { label: "CAPTURE", className: "capture" },
  { label: "VERIFY", className: "verify" },
  { label: "MAP", className: "map" },
  { label: "REPORT", className: "report" },
] as const;

function BrandPanel() {
  return (
    <aside className={sharedStyles.brandPanel} aria-label="PureHive ESG overview">
      <Link className={sharedStyles.brandHeader} href="/" aria-label="PureHive ESG home">
        <span className={sharedStyles.brandLogo}>
          <img src="/assets/signup/logo-mark.svg" alt="" />
        </span>
        <span className={sharedStyles.brandName}>PureHive ESG</span>
      </Link>

      <div className={sharedStyles.brandContent}>
        <div className={sharedStyles.illustration} aria-hidden="true">
          <div className={sharedStyles.evidenceCard}>
            <div className={sharedStyles.evidenceRow}>
              <div className={sharedStyles.evidencePhoto}>
                <img src="/assets/signup/evidence-icon.svg" alt="" />
              </div>
              <div className={sharedStyles.evidenceDetails}>
                <strong>Washroom inspection</strong>
                <span>Block A, Level 2 · 08:42 · J. Bello</span>
              </div>
            </div>
            <div className={sharedStyles.badgeRow}>
              <span className={`${sharedStyles.badge} ${sharedStyles.verifiedBadge}`}>
                <img src="/assets/signup/dot-verified.svg" alt="" />
                Verified
              </span>
              <span className={`${sharedStyles.badge} ${sharedStyles.contractBadge}`}>
                <img src="/assets/signup/dot-contract.svg" alt="" />
                Contract: Daily washroom check
              </span>
            </div>
          </div>

          <div className={sharedStyles.coverageCard}>
            <span className={sharedStyles.coverageLabel}>Evidence coverage · Nov</span>
            <strong className={sharedStyles.coverageValue}>96%</strong>
            <span className={sharedStyles.progressTrack}>
              <span className={sharedStyles.progressValue} />
            </span>
          </div>
        </div>

        <div className={sharedStyles.brandCopy}>
          <h1>
            Prove the work.
            <br />
            Protect the contract.
          </h1>
          <p>
            Capture evidence on site, verify it, map it to contract requirements and send clients a report they can trust.
          </p>
          <div className={sharedStyles.processRow}>
            {processSteps.map((step, index) => (
              <span className={sharedStyles.processItem} key={step.label}>
                <span className={`${sharedStyles.processPill} ${sharedStyles[step.className]}`}>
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

export default function LoginPage() {
  const router = useRouter();
  const [rememberMe, setRememberMe] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSigningIn(true);
    router.push("/authenticator?mode=verify&name=Adaeze");
  };

  return (
    <div className={sharedStyles.page}>
      <BrandPanel />

      <main className={sharedStyles.formArea}>
        <MobileAuthHeader />
        <form className={sharedStyles.form} onSubmit={handleSubmit}>
          <div className={sharedStyles.formHeader}>
            <h2>Welcome back</h2>
            <p>Log in to your company workspace.</p>
          </div>

          <div className={sharedStyles.fields}>
            <label className={sharedStyles.field} htmlFor="work-email">
              <span>Work email</span>
              <input
                id="work-email"
                name="email"
                type="email"
                placeholder="adaeze@brightwaycleaning.co.uk"
                defaultValue="demo.admin@purehive.test"
                autoComplete="email"
                required
              />
            </label>

            <label className={sharedStyles.field} htmlFor="password">
              <span>Password</span>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••••••"
                defaultValue="PureHiveDemo123!"
                autoComplete="current-password"
                required
              />
            </label>
          </div>

          <div className={authStyles.loginOptions}>
            <label className={authStyles.rememberOption} htmlFor="remember-me">
              <span className={authStyles.checkbox}>
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />
                <span className={authStyles.checkboxVisual} aria-hidden="true" />
              </span>
              <span>Keep me signed in</span>
            </label>

            <Link className={authStyles.forgotButton} href="/forgot-password">
              Forgot password?
            </Link>
          </div>

          <button className={authStyles.loginButton} type="submit" disabled={signingIn}>
            {signingIn ? "Signing in…" : "Log in"}
          </button>

          <p className={authStyles.newAccount}>
            <span>New to PureHive?</span>
            <Link href="/signup">Create a company account</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
