"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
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

const demoPassword = "PureHiveDemo123!";

export default function OperativePage() {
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
    const name = String(formData.get("name") ?? "Joseph").trim() || "Joseph";
    router.push(`/authenticator?mode=setup&name=${encodeURIComponent(name)}&role=operator`);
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

            <label className={styles.field} htmlFor="operative-password">
              <span>Password</span>
              <input
                id="operative-password"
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

            <label className={styles.field} htmlFor="operative-confirm-password">
              <span>Confirm password</span>
              <input
                id="operative-confirm-password"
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
