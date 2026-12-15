/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screen. */
"use client";

import { useState, type FormEvent } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import sharedStyles from "../signup/page.module.css";
import recoveryStyles from "../auth-recovery.module.css";

export default function ResetPasswordPage() {
  const [formMessage, setFormMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmation = String(formData.get("confirmation") ?? "");

    if (password !== confirmation) {
      setFormMessage("Passwords do not match.");
      return;
    }

    setFormMessage("Your password has been updated. You can now log in.");
  };

  return (
    <div className={sharedStyles.page}>
      <AuthBrandPanel />

      <main className={sharedStyles.formArea}>
        <MobileAuthHeader />
        <form className={sharedStyles.form} onSubmit={handleSubmit}>
          <div className={sharedStyles.formHeader}>
            <h2>Set a new password</h2>
            <p>Use a password you don&apos;t use anywhere else.</p>
          </div>

          <div className={recoveryStyles.resetFields}>
            <div className={recoveryStyles.resetAlert}>
              <img src="/assets/signup/check-circle.svg" alt="" />
              <div className={recoveryStyles.resetAlertCopy}>
                <strong>Reset link verified</strong>
                <span>Choose a new password for adaeze@brightwaycleaning.co.uk</span>
              </div>
            </div>

            <label className={`${sharedStyles.field} ${recoveryStyles.resetField}`} htmlFor="new-password">
              <span>New password</span>
              <input
                id="new-password"
                name="password"
                type="password"
                placeholder="••••••••••"
                defaultValue="PureHiveDemo123!"
                minLength={8}
                autoComplete="new-password"
                autoFocus
                required
              />
            </label>

            <label className={sharedStyles.field} htmlFor="confirm-password">
              <span>Confirm new password</span>
              <input
                id="confirm-password"
                name="confirmation"
                type="password"
                placeholder="••••••••••"
                defaultValue="PureHiveDemo123!"
                minLength={8}
                autoComplete="new-password"
                required
              />
            </label>
          </div>

          <div className={recoveryStyles.passwordRules} aria-label="Password requirements">
            <div className={recoveryStyles.passwordRule}>
              <img src="/assets/signup/check-circle-small.svg" alt="" />
              <span>At least 8 characters</span>
            </div>
            <div className={recoveryStyles.passwordRule}>
              <img src="/assets/signup/check-circle-small.svg" alt="" />
              <span>Contains a number</span>
            </div>
            <div className={recoveryStyles.passwordRule}>
              <img src="/assets/signup/clock.svg" alt="" />
              <span>Different from your last password</span>
            </div>
          </div>

          <button className={recoveryStyles.resetButton} type="submit">
            Update password and log in
          </button>

          {formMessage ? (
            <p className={recoveryStyles.recoveryMessage} role="status">
              {formMessage}
            </p>
          ) : null}
        </form>
      </main>
    </div>
  );
}
