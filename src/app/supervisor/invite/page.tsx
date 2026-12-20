"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import styles from "../page.module.css";

function InviteCard() {
  return (
    <section className={styles.inviteCard} aria-label="Workspace invitation">
      <div className={styles.inviteIdentity}>
        <span className={styles.inviteCopy}>
          <strong>You&apos;ve been invited</strong>
          <span>Join your company workspace on PureHive</span>
        </span>
      </div>
      <div className={styles.inviteBadges}>
        <span className={styles.roleBadge}>Supervisor</span>
      </div>
    </section>
  );
}

export default function SupervisorInvitePage() {
  const router = useRouter();
  const [showPasswords, setShowPasswords] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [formMessage, setFormMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmation) {
      setFormMessage("Passwords do not match.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim().split(" ")[0];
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

          <div className={styles.fields}>
            <label className={styles.field} htmlFor="supervisor-name">
              <span>Full name</span>
              <input
                id="supervisor-name"
                name="name"
                type="text"
                placeholder="Your full name"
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
                placeholder="Enter password"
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
                placeholder="Confirm password"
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
