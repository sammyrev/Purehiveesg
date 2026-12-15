"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import styles from "../page.module.css";

const supervisedSites = [
  "Canary Wharf Tower",
  "Kingsway Offices",
  "One Riverside",
  "Elm Court Housing",
];

function BuildingIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
      <path d="M3.25 13.25V3.5l4.75-1v10.75M8 5.25h4.75v8M1.75 13.25h12.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.25 5.25h.01M5.25 7.5h.01M5.25 9.75h.01M10.5 7h.01M10.5 9.25h.01M10.5 11.5h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function InviteCard() {
  return (
    <section className={styles.inviteCard} aria-label="Workspace invitation">
      <div className={styles.inviteIdentity}>
        <span className={styles.workspaceAvatar}>BC</span>
        <span className={styles.inviteCopy}>
          <strong>Brightway Cleaning</strong>
          <span>Adaeze Okafor (admin) invited you</span>
        </span>
      </div>
      <div className={styles.inviteBadges}>
        <span className={styles.roleBadge}>Supervisor</span>
        <span className={styles.sitesBadge}>4 sites</span>
      </div>
    </section>
  );
}

const demoPassword = "PureHiveDemo123!";

export default function SupervisorInvitePage() {
  const router = useRouter();
  const [showPasswords, setShowPasswords] = useState(false);
  const [password, setPassword] = useState(demoPassword);
  const [confirmation, setConfirmation] = useState(demoPassword);
  const [formMessage, setFormMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmation) {
      setFormMessage("Passwords do not match.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "Tunde").trim() || "Tunde";
    router.push(`/authenticator?mode=setup&name=${encodeURIComponent(name)}&role=supervisor`);
  };

  return (
    <div className={styles.page}>
      <AuthBrandPanel />

      <main className={styles.formArea}>
        <MobileAuthHeader />

        <form className={styles.form} onSubmit={handleSubmit}>
          <InviteCard />

          <div className={styles.formHeader}>
            <h1>Join as a supervisor</h1>
            <p>You&apos;ll assign issues and verify evidence for your sites.</p>
          </div>

          <section className={styles.siteSection} aria-labelledby="supervised-sites">
            <h2 id="supervised-sites">Sites you&apos;ll supervise</h2>
            <ul className={styles.siteList}>
              {supervisedSites.map((site) => (
                <li key={site}>
                  <BuildingIcon />
                  <span>{site}</span>
                </li>
              ))}
            </ul>
            <div className={styles.mobileSiteSummary}>
              <BuildingIcon />
              <span>Canary Wharf, Kingsway, One Riverside, Elm Court</span>
            </div>
          </section>

          <div className={styles.fields}>
            <label className={styles.field} htmlFor="supervisor-name">
              <span>Full name</span>
              <input
                id="supervisor-name"
                name="name"
                type="text"
                defaultValue="Tunde Adeyemi"
                autoComplete="name"
                required
              />
            </label>

            <label className={styles.field} htmlFor="supervisor-password">
              <span>Create password</span>
              <input
                id="supervisor-password"
                name="password"
                type={showPasswords ? "text" : "password"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setFormMessage("");
                }}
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
                value={confirmation}
                onChange={(event) => {
                  setConfirmation(event.target.value);
                  setFormMessage("");
                }}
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

          <button className={styles.submitButton} type="submit">
            Secure account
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
