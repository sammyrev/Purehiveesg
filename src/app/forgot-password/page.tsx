/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screen. */
"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import sharedStyles from "../signup/page.module.css";
import recoveryStyles from "../auth-recovery.module.css";

export default function ForgotPasswordPage() {
  const [formMessage, setFormMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormMessage("If an account exists for that email, a secure reset link will be sent shortly.");
  };

  return (
    <div className={sharedStyles.page}>
      <AuthBrandPanel />

      <main className={sharedStyles.formArea}>
        <MobileAuthHeader />
        <form className={sharedStyles.form} onSubmit={handleSubmit}>
          <div className={sharedStyles.formHeader}>
            <h2>Reset your password</h2>
            <p>Enter the email you use for PureHive and we&apos;ll send you a secure reset link. The link expires after 30 minutes.</p>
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
          </div>

          {formMessage ? (
            <div className={recoveryStyles.resetAlert} role="status">
              <img src="/assets/signup/check-circle.svg" alt="" />
              <div className={recoveryStyles.resetAlertCopy}>
                <strong>Check your email</strong>
                <span>{formMessage}</span>
              </div>
            </div>
          ) : null}

          <button className={recoveryStyles.recoveryButton} type="submit">
            Send reset link
          </button>

          <Link className={recoveryStyles.backLink} href="/login">
            <img src="/assets/signup/chevron-left.svg" alt="" />
            Back to log in
          </Link>
        </form>
      </main>
    </div>
  );
}
