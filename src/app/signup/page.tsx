/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screen. */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sign_up } from "@/store/auth_slice";
import styles from "./page.module.css";

export default function SignUpPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const is_submitting = useAppSelector((state) => state.auth.status === "loading");
  const [agreed, setAgreed] = useState(true);
  const [showPasswords, setShowPasswords] = useState(false);
  const [formMessage, setFormMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormMessage("");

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

    const full_name = String(formData.get("name") ?? "").trim();
    const result = await dispatch(
      sign_up({
        full_name,
        email: String(formData.get("email") ?? "").trim(),
        password,
        confirmation,
        accepted_terms: agreed,
      }),
    );

    if (sign_up.fulfilled.match(result)) {
      router.push(`/authenticator?mode=setup&name=${encodeURIComponent(full_name.split(" ")[0])}`);
      return;
    }

    setFormMessage(result.payload ?? "Could not create your account. Please try again.");
  };

  return (
    <div className={styles.page}>
      <AuthBrandPanel />

      <main className={styles.formArea}>
        <MobileAuthHeader />
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formHeader}>
            <h2>Create your company account</h2>
            <p>You&apos;ll be the company administrator. You can invite supervisors and operatives next.</p>
          </div>

          <div className={styles.fields}>
            <label className={styles.field} htmlFor="full-name">
              <span>Full name</span>
              <input id="full-name" name="name" type="text" placeholder="Your full name" autoComplete="name" required />
            </label>

            <label className={styles.field} htmlFor="work-email">
              <span>Work email</span>
              <input id="work-email" name="email" type="email" placeholder="name@company.co.uk" autoComplete="email" required />
            </label>

            <label className={styles.field} htmlFor="password">
              <span>Password</span>
              <input
                id="password"
                name="password"
                type={showPasswords ? "text" : "password"}
                placeholder="Enter password"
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
                placeholder="Confirm password"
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

          <button className={styles.submitButton} type="submit" disabled={is_submitting}>
            {is_submitting ? "Creating account…" : "Create account"}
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
