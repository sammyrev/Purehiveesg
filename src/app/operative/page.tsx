"use client";

import { useState, type FormEvent } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import styles from "./page.module.css";

function InviteCard() {
  return (
    <section className={styles.inviteCard} aria-label="Workspace invitation">
      <div className={styles.inviteIdentity}>
        <span className={styles.workspaceAvatar}>BC</span>
        <span className={styles.inviteCopy}>
          <strong>Brightway Cleaning</strong>
          <span>Tunde Adeyemi invited you</span>
        </span>
      </div>
      <div className={styles.inviteBadges}>
        <span className={styles.roleBadge}>Operative</span>
        <span className={styles.siteBadge}>Canary Wharf Tower</span>
      </div>
    </section>
  );
}

export default function OperativePage() {
  const [formMessage, setFormMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormMessage("You’re in — your operative workspace is ready.");
  };

  return (
    <div className={styles.page}>
      <AuthBrandPanel />

      <main className={styles.formArea}>
        <MobileAuthHeader />

        <form className={styles.form} onSubmit={handleSubmit}>
          <InviteCard />

          <div className={styles.formHeader}>
            <h1>Set up your account</h1>
            <p>You&apos;ll use this to record your work and upload photos on site.</p>
          </div>

          <div className={styles.fields}>
            <label className={styles.field} htmlFor="operative-name">
              <span>Full name</span>
              <input
                id="operative-name"
                name="name"
                type="text"
                defaultValue="Joseph Bello"
                autoComplete="name"
                required
              />
            </label>

            <label className={styles.field} htmlFor="operative-mobile">
              <span>Mobile number</span>
              <input
                id="operative-mobile"
                name="mobile"
                type="tel"
                defaultValue="07700 900 123"
                inputMode="tel"
                autoComplete="tel"
                pattern="[0-9 +()\-]{7,}"
                required
              />
            </label>

            <label className={styles.field} htmlFor="operative-pin">
              <span>Create a 6-digit PIN</span>
              <input
                id="operative-pin"
                name="pin"
                type="password"
                defaultValue="246810"
                inputMode="numeric"
                pattern="[0-9]{6}"
                minLength={6}
                maxLength={6}
                autoComplete="new-password"
                required
              />
              <small>Faster than a password when you&apos;re wearing gloves</small>
            </label>
          </div>

          <button className={styles.submitButton} type="submit">
            Join workspace
          </button>

          {formMessage ? (
            <p className={styles.formMessage} role="status">
              {formMessage}
            </p>
          ) : null}
        </form>
      </main>
    </div>
  );
}
