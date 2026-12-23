"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import { clear_auth_error, login_cancelled, resend_email_verification, verify_email } from "@/store/auth_slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import styles from "../authenticator/page.module.css";
import signup_styles from "../signup/page.module.css";
import { run_in_background } from "@/lib/background";

function mask_email(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  return `${local.slice(0, 1)}${"•".repeat(Math.min(Math.max(local.length - 1, 2), 5))}@${domain}`;
}

function CodeInput({
  value,
  index,
  active,
  onChange,
  onKeyDown,
  onPaste,
  inputRef,
}: {
  value: string;
  index: number;
  active: boolean;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  inputRef: (element: HTMLInputElement | null) => void;
}) {
  return (
    <input
      ref={inputRef}
      className={styles.codeInput}
      aria-label={`Email verification code digit ${index + 1}`}
      inputMode="numeric"
      maxLength={1}
      type="text"
      autoComplete="one-time-code"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      data-active={active}
    />
  );
}

export default function EmailVerificationFlow({ name: name_from_url }: { name: string }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const pending_verification = useAppSelector((state) => state.auth.pending_verification);
  const server_error = useAppSelector((state) => state.auth.error);
  const is_submitting = useAppSelector((state) => state.auth.status === "loading");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const digits_ref = useRef(digits);
  const input_refs = useRef<Array<HTMLInputElement | null>>([]);
  const submitting_ref = useRef(false);
  const [resend_message, set_resend_message] = useState("");

  const name = pending_verification?.first_name ?? name_from_url;
  const email = pending_verification?.email ?? "";
  const active_index = Math.min(digits.filter(Boolean).length, 5);

  useEffect(() => {
    dispatch(clear_auth_error());
    if (!pending_verification) {
      router.replace("/login");
    }
    // The verification proof is intentionally memory-only. A reload resumes through login.
  }, [dispatch, pending_verification, router]);

  useEffect(() => {
    input_refs.current[active_index]?.focus();
  }, [active_index]);

  const submit_code = async (code: string) => {
    if (submitting_ref.current) return;
    submitting_ref.current = true;
    set_resend_message("");
    const result = await dispatch(verify_email(code));
    if (verify_email.fulfilled.match(result)) {
      const user = result.payload.user;
      router.push(
        user.authenticator_enabled
          ? user.onboarding_step === "complete"
            ? "/admin/dashboard"
            : "/admin/onboarding"
          : `/authenticator?mode=setup&name=${encodeURIComponent(user.full_name.split(" ")[0])}`,
      );
      return;
    }

    submitting_ref.current = false;
    const empty_digits = ["", "", "", "", "", ""];
    digits_ref.current = empty_digits;
    setDigits(empty_digits);
    if (result.payload?.startsWith("Your email verification session expired")) {
      router.replace("/login");
      return;
    }
    input_refs.current[0]?.focus();
  };

  const apply_digits = (next_digits: string[]) => {
    digits_ref.current = next_digits;
    setDigits(next_digits);
    if (next_digits.every(Boolean)) {
      run_in_background(submit_code(next_digits.join("")));
    }
  };

  const update_digit = (index: number, value: string) => {
    const next_digit = value.replace(/\D/g, "").slice(-1);
    apply_digits(digits_ref.current.map((digit, digit_index) => (digit_index === index ? next_digit : digit)));
    if (next_digit && index < 5) input_refs.current[index + 1]?.focus();
  };

  const handle_paste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    apply_digits(Array.from({ length: 6 }, (_, index) => pasted[index] ?? ""));
    input_refs.current[Math.min(pasted.length, 6) - 1]?.focus();
  };

  const handle_key_down = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      input_refs.current[index - 1]?.focus();
    }
  };

  const handle_submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (digits.some((digit) => !digit)) return;
    run_in_background(submit_code(digits_ref.current.join("")));
  };

  const handle_resend = async () => {
    set_resend_message("");
    const result = await dispatch(resend_email_verification());
    if (resend_email_verification.fulfilled.match(result)) {
      const empty_digits = ["", "", "", "", "", ""];
      digits_ref.current = empty_digits;
      setDigits(empty_digits);
      set_resend_message("A new code is on its way.");
      input_refs.current[0]?.focus();
    }
  };

  return (
    <div className={signup_styles.page}>
      <AuthBrandPanel />
      <main className={signup_styles.formArea}>
        <MobileAuthHeader />
        <form className={`${styles.form} ${styles.verifyForm}`} onSubmit={handle_submit}>
          <div className={styles.formHeader}>
            <h1>{name ? `Good morning, ${name}` : "Verify your account"}</h1>
            <p>
              We sent a 6-digit code to {email ? <strong>{mask_email(email)}</strong> : "your inbox"}. Enter it below to verify your
              account.
            </p>
          </div>

          <div className={styles.pinField} aria-label="Email verification code">
            <div className={styles.pinRow}>
              {digits.map((digit, index) => (
                <span
                  key={index}
                  className={`${styles.pinSlot} ${digit ? styles.pinSlotFilled : ""} ${index === active_index ? styles.pinSlotActive : ""}`}
                >
                  {digit ? <i /> : null}
                  <CodeInput
                    index={index}
                    value={digit}
                    active={index === active_index}
                    inputRef={(element) => {
                      input_refs.current[index] = element;
                    }}
                    onChange={(value) => update_digit(index, value)}
                    onKeyDown={(event) => handle_key_down(index, event)}
                    onPaste={handle_paste}
                  />
                </span>
              ))}
            </div>
          </div>

          <button className={styles.submitButton} type="submit" disabled={is_submitting || digits.some((digit) => !digit)}>
            {is_submitting ? "Checking…" : "Verify account"}
          </button>

          {resend_message || server_error ? (
            <p className={styles.formError} role="alert">
              {resend_message || server_error}
            </p>
          ) : null}

          <button className={styles.backupToggle} type="button" onClick={() => run_in_background(handle_resend())} disabled={is_submitting}>
            Didn&apos;t get the email? Send a new code
          </button>

          <p className={styles.switchAccount}>
            Wrong account?{" "}
            <Link href="/login" onClick={() => dispatch(login_cancelled())}>
              Back to log in
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
