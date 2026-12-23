/* eslint-disable @next/next/no-img-element -- Local SVG export shared with the signup screen. */
"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import { role_labels } from "@/lib/team_roles";
import styles from "../signup/page.module.css";
import invite_styles from "../supervisor/page.module.css";
import { useInvite } from "./useInvite";
import { on_submit } from "@/lib/background";

const role_copy = {
  admin: { title: "Join as an admin", copy: "You'll help manage the company, sites, contracts, users and reports." },
  supervisor: { title: "Join as a supervisor", copy: "You'll assign issues and verify evidence for your sites." },
  operator: { title: "Set up your account", copy: "You'll use this to record your work and upload photos on site." },
} as const;

export default function AcceptInvitePage() {
  const { state, problem, is_submitting, form_message: formMessage, set_form_message: setFormMessage, submit } = useInvite("admin");
  const [showPasswords, setShowPasswords] = useState(false);
  const [agreed, setAgreed] = useState(true);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => submit(event, agreed);

  return (
    <div className={styles.page}>
      <AuthBrandPanel />

      <main className={styles.formArea}>
        <MobileAuthHeader />
        {problem ? (
          <div className={styles.form} role="alert">
            <div className={styles.formHeader}>
              <h2>{problem.title}</h2>
              <p>{problem.copy}</p>
            </div>
            <p className={styles.loginPrompt}>
              <span>Already have an account?</span> <Link href="/login">Log in</Link>
            </p>
          </div>
        ) : !state ? (
          <div className={styles.form} role="status" aria-busy="true">
            <div className={styles.formHeader}>
              <h2>Opening your invite…</h2>
            </div>
          </div>
        ) : state.status === "ready" ? (
          <form className={styles.form} onSubmit={on_submit(handleSubmit)}>
            <section className={invite_styles.inviteCard} aria-label="Workspace invitation">
              <div className={invite_styles.inviteIdentity}>
                <span className={invite_styles.inviteCopy}>
                  <strong>{state.preview.invited_by_name} invited you</strong>
                  <span>Join {state.preview.company_name} on PureHive</span>
                </span>
              </div>
              <div className={invite_styles.inviteBadges}>
                <span className={invite_styles.roleBadge}>{role_labels[state.preview.role]}</span>
              </div>
            </section>

            <div className={styles.formHeader}>
              <h2>{role_copy[state.preview.role].title}</h2>
              <p>{role_copy[state.preview.role].copy}</p>
            </div>

            <div className={styles.fields}>
              <label className={styles.field} htmlFor="invite-full-name">
                <span>Full name</span>
                <input id="invite-full-name" name="name" type="text" placeholder="Your full name" autoComplete="name" required />
              </label>

              <label className={styles.field} htmlFor="invite-email">
                <span>Work email</span>
                <input id="invite-email" name="email" type="email" value={state.preview.email} readOnly autoComplete="email" />
              </label>

              <label className={styles.field} htmlFor="invite-password">
                <span>Create password</span>
                <input
                  id="invite-password"
                  name="password"
                  type={showPasswords ? "text" : "password"}
                  placeholder="Enter password"
                  minLength={8}
                  autoComplete="new-password"
                  required
                  onChange={() => setFormMessage("")}
                />
                <small>At least 8 characters, with a number</small>
              </label>

              <label className={styles.field} htmlFor="invite-confirm-password">
                <span>Confirm password</span>
                <input
                  id="invite-confirm-password"
                  name="confirmation"
                  type={showPasswords ? "text" : "password"}
                  placeholder="Confirm password"
                  minLength={8}
                  autoComplete="new-password"
                  required
                  onChange={() => setFormMessage("")}
                />
              </label>

              <button className={styles.showPasswordsButton} type="button" onClick={() => setShowPasswords((current) => !current)}>
                {showPasswords ? "Hide passwords" : "Show passwords"}
              </button>
            </div>

            <label className={styles.termsRow} htmlFor="invite-terms">
              <span className={styles.checkbox}>
                <input
                  id="invite-terms"
                  name="terms"
                  type="checkbox"
                  checked={agreed}
                  onChange={(event) => {
                    setAgreed(event.target.checked);
                    setFormMessage("");
                  }}
                />
                <span className={styles.checkboxVisual} aria-hidden="true">
                  <img src="/assets/signup/check.svg" alt="" />
                </span>
              </span>
              <span>I agree to the pilot terms and privacy notice. Records stay private to my company workspace.</span>
            </label>

            <button className={styles.submitButton} type="submit" disabled={is_submitting}>
              {is_submitting ? "Creating account…" : "Secure account"}
            </button>

            {formMessage ? (
              <p className={styles.formMessage} role="alert">
                {formMessage}
              </p>
            ) : null}
          </form>
        ) : null}
      </main>
    </div>
  );
}
