/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screen. */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sign_up } from "@/store/auth_slice";
import styles from "./page.module.css";
import { form_text } from "@/lib/form";
import { on_submit } from "@/lib/background";

type SignUpField = "name" | "email" | "password" | "confirmation" | "terms";

const field_ids: Record<SignUpField, string> = {
  name: "full-name",
  email: "work-email",
  password: "password",
  confirmation: "confirm-password",
  terms: "terms",
};

/** The API only returns a message, so match it to the field it is about. */
function field_for_message(message: string): SignUpField | null {
  if (/terms|privacy/i.test(message)) return "terms";
  if (/match|confirm/i.test(message)) return "confirmation";
  if (/email/i.test(message)) return "email";
  if (/password/i.test(message)) return "password";
  if (/name/i.test(message)) return "name";
  return null;
}

export default function SignUpPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const is_submitting = useAppSelector((state) => state.auth.status === "loading");
  const [agreed, setAgreed] = useState(true);
  const [showPasswords, setShowPasswords] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [errorField, setErrorField] = useState<SignUpField | null>(null);

  const show_error = (message: string) => {
    const field = field_for_message(message);
    setFormMessage(message);
    setErrorField(field);
    if (field) {
      const element = document.getElementById(field_ids[field]);
      element?.focus({ preventScroll: true });
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const clear_error = (field: SignUpField) => {
    if (errorField !== field) return;
    setErrorField(null);
    setFormMessage("");
  };

  const input_props = (field: SignUpField) => ({
    className: errorField === field ? styles.inputInvalid : undefined,
    "aria-invalid": errorField === field ? true : undefined,
    "aria-describedby": errorField === field ? `${field_ids[field]}-error` : undefined,
    onChange: () => clear_error(field),
  });

  const field_error = (field: SignUpField) =>
    errorField === field ? (
      <small className={styles.fieldError} id={`${field_ids[field]}-error`} role="alert">
        {formMessage}
      </small>
    ) : null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormMessage("");
    setErrorField(null);

    if (!agreed) {
      show_error("Please accept the pilot terms and privacy notice to continue.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const password = form_text(formData, "password");
    const confirmation = form_text(formData, "confirmation");

    if (password !== confirmation) {
      show_error("Passwords do not match.");
      return;
    }

    const full_name = form_text(formData, "name").trim();
    const result = await dispatch(
      sign_up({
        full_name,
        email: form_text(formData, "email").trim(),
        password,
        confirmation,
        accepted_terms: agreed,
      }),
    );

    if (sign_up.fulfilled.match(result)) {
      router.push(`/verify-email?name=${encodeURIComponent(full_name.split(" ")[0])}`);
      return;
    }

    show_error(result.payload ?? "Could not create your account. Please try again.");
  };

  return (
    <div className={styles.page}>
      <AuthBrandPanel />

      <main className={styles.formArea}>
        <MobileAuthHeader />
        <form className={styles.form} onSubmit={on_submit(handleSubmit)}>
          <div className={styles.formHeader}>
            <h2>Create your company account</h2>
            <p>You&apos;ll verify your email, connect 2FA, then invite supervisors and operatives.</p>
          </div>

          <div className={styles.fields}>
            <label className={styles.field} htmlFor="full-name">
              <span>Full name</span>
              <input
                id="full-name"
                name="name"
                type="text"
                placeholder="Your full name"
                autoComplete="name"
                required
                {...input_props("name")}
              />
              {field_error("name")}
            </label>

            <label className={styles.field} htmlFor="work-email">
              <span>Work email</span>
              <input
                id="work-email"
                name="email"
                type="email"
                placeholder="name@company.co.uk"
                autoComplete="email"
                required
                {...input_props("email")}
              />
              {field_error("email")}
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
                {...input_props("password")}
              />
              {field_error("password") ?? <small>At least 8 characters, with a number</small>}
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
                {...input_props("confirmation")}
              />
              {field_error("confirmation")}
            </label>

            <button className={styles.showPasswordsButton} type="button" onClick={() => setShowPasswords((current) => !current)}>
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
                onChange={(event) => {
                  setAgreed(event.target.checked);
                  clear_error("terms");
                }}
              />
              <span className={`${styles.checkboxVisual} ${errorField === "terms" ? styles.checkboxInvalid : ""}`} aria-hidden="true">
                <img src="/assets/signup/check.svg" alt="" />
              </span>
            </span>
            <span>I agree to the pilot terms and privacy notice. Records stay private to my company workspace.</span>
          </label>

          <button className={styles.submitButton} type="submit" disabled={is_submitting}>
            {is_submitting ? "Creating account…" : "Create account"}
          </button>

          {formMessage && (!errorField || errorField === "terms") ? (
            <p className={styles.formMessage} role="alert">
              {formMessage}
            </p>
          ) : null}

          <p className={styles.loginPrompt}>
            <span>Already have an account?</span> <Link href="/login">Log in</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
