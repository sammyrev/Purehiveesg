"use client";

import Link from "next/link";
import { useState } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import { useInvite } from "@/app/accept-invite/useInvite";
import { role_labels } from "@/lib/team_roles";
import styles from "../page.module.css";
import { on_submit } from "@/lib/background";

export default function SupervisorInvitePage() {
  const { state, problem, is_submitting, form_message, set_form_message, submit } = useInvite("supervisor");
  const [showPasswords, setShowPasswords] = useState(false);

  return (
    <div className={styles.page}>
      <AuthBrandPanel />

      <main className={styles.formArea}>
        <MobileAuthHeader />

        {problem ? (
          <div className={styles.form} role="alert">
            <div className={styles.formHeader}>
              <h1>{problem.title}</h1>
              <p>{problem.copy}</p>
            </div>
            <p className={styles.termsNote}>
              Already have an account? <Link href="/login">Log in</Link>
            </p>
          </div>
        ) : !state ? (
          <div className={styles.form} role="status" aria-busy="true">
            <div className={styles.formHeader}>
              <h1>Opening your invite…</h1>
            </div>
          </div>
        ) : state.status === "ready" ? (
          <form className={styles.form} onSubmit={on_submit(submit)}>
            <section className={styles.inviteCard} aria-label="Workspace invitation">
              <div className={styles.inviteIdentity}>
                <span className={styles.inviteCopy}>
                  <strong>{state.preview.invited_by_name} invited you</strong>
                  <span>Join {state.preview.company_name} on PureHive</span>
                </span>
              </div>
              <div className={styles.inviteBadges}>
                <span className={styles.roleBadge}>{role_labels[state.preview.role]}</span>
              </div>
            </section>

            <div className={styles.formHeader}>
              <h1>Join as a supervisor</h1>
              <p>You&apos;ll assign issues and verify evidence for your sites.</p>
            </div>

            <div className={styles.fields}>
              <label className={styles.field} htmlFor="supervisor-name">
                <span>Full name</span>
                <input id="supervisor-name" name="name" type="text" placeholder="Your full name" autoComplete="name" required />
              </label>

              <label className={styles.field} htmlFor="supervisor-email">
                <span>Work email</span>
                <input id="supervisor-email" name="email" type="email" value={state.preview.email} readOnly autoComplete="email" />
              </label>

              <label className={styles.field} htmlFor="supervisor-password">
                <span>Create password</span>
                <input
                  id="supervisor-password"
                  name="password"
                  type={showPasswords ? "text" : "password"}
                  placeholder="Enter password"
                  onChange={() => set_form_message("")}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
                <small>At least 8 characters, with a number</small>
              </label>

              <label className={styles.field} htmlFor="supervisor-confirm-password">
                <span>Confirm password</span>
                <input
                  id="supervisor-confirm-password"
                  name="confirmation"
                  type={showPasswords ? "text" : "password"}
                  placeholder="Confirm password"
                  onChange={() => set_form_message("")}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </label>

              <button className={styles.showPasswordsButton} type="button" onClick={() => setShowPasswords((current) => !current)}>
                {showPasswords ? "Hide passwords" : "Show passwords"}
              </button>
            </div>

            <button className={styles.submitButton} type="submit" disabled={is_submitting}>
              {is_submitting ? "Creating account…" : "Secure account"}
            </button>

            <p className={styles.termsNote}>
              By continuing you agree to the pilot terms and privacy notice. Records stay private to your company workspace.
            </p>

            {form_message ? (
              <p className={styles.formMessage} role="alert">
                {form_message}
              </p>
            ) : null}
          </form>
        ) : null}
      </main>
    </div>
  );
}
