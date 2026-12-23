/* eslint-disable @next/next/no-img-element -- Local SVG and logo assets from the referenced design. */
"use client";

import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import type { AuthUser } from "@/lib/api_types";
import { clear_auth_error, confirm_authenticator, login_cancelled, verify_login } from "@/store/auth_slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { load_authenticator_setup } from "@/store/onboarding_slice";
import styles from "./page.module.css";

const keypadKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "backspace"] as const;
type AuthRole = "admin" | "supervisor" | "operator";

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 9h10v10H9V9ZM5 15H4V4h11v1" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" />
    </svg>
  );
}

function QrCode({ uri }: { uri: string }) {
  const [qrDataUrl, setQrDataUrl] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!uri) return;

    void QRCode.toDataURL(uri, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 240,
      color: {
        dark: "#120048",
        light: "#ffffff",
      },
    }).then((url) => {
      if (!cancelled) {
        setQrDataUrl(url);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [uri]);

  if (!uri || !qrDataUrl) {
    return <div className={styles.qrCode} aria-hidden="true" />;
  }

  return (
    <img
      className={styles.qrCode}
      src={qrDataUrl}
      alt="Authenticator app QR code for PureHive ESG"
      width={240}
      height={240}
    />
  );
}

function CodeInput({ value, onChange, onKeyDown, onPaste, inputRef, index, required = true }: {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  inputRef: (element: HTMLInputElement | null) => void;
  index: number;
  active: boolean;
  required?: boolean;
}) {
  return (
    <input
      ref={inputRef}
      className={styles.codeInput}
      aria-label={`Authenticator code digit ${index + 1}`}
      inputMode="numeric"
      maxLength={1}
      type="text"
      autoComplete="one-time-code"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      required={required}
    />
  );
}

function VerifyFlow({ name: name_from_url, role }: { name: string; role: AuthRole }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const pending_login = useAppSelector((state) => state.auth.pending_login);
  const server_error = useAppSelector((state) => state.auth.error);
  const verifying = useAppSelector((state) => state.auth.status === "loading");
  const name = pending_login?.first_name ?? name_from_url;
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const digits_ref = useRef(digits);
  const [use_backup_code, setUseBackupCode] = useState(false);
  const [backup_code, setBackupCode] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const submittingRef = useRef(false);

  const filledCount = digits.filter(Boolean).length;
  const activeIndex = Math.min(filledCount, 5);

  // The code submits itself once the sixth digit is in.
  const submitIfComplete = (next_digits: string[]) => {
    if (!next_digits.every(Boolean)) return;
    void submitCode(next_digits.join(""));
  };

  // Always holds the newest digits, so fast typing or pasting never works from a stale render.
  const apply_digits = (next_digits: string[]) => {
    digits_ref.current = next_digits;
    setDigits(next_digits);
    submitIfComplete(next_digits);
  };

  const updateDigit = (index: number, value: string) => {
    const nextDigit = value.replace(/\D/g, "").slice(-1);
    apply_digits(digits_ref.current.map((digit, digitIndex) => digitIndex === index ? nextDigit : digit));
    if (nextDigit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const appendDigit = (value: string) => {
    const index = digits_ref.current.findIndex((digit) => !digit);
    if (index === -1) return;
    apply_digits(digits_ref.current.map((digit, digitIndex) => digitIndex === index ? value : digit));
  };

  const removeDigit = () => {
    const index = digits_ref.current.map(Boolean).lastIndexOf(true);
    if (index === -1) return;
    apply_digits(digits_ref.current.map((digit, digitIndex) => digitIndex === index ? "" : digit));
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    apply_digits(Array.from({ length: 6 }, (_, index) => pasted[index] ?? ""));
    inputRefs.current[Math.min(pasted.length, 6) - 1]?.focus();
  };

  const submitCode = async (code: string) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setFormMessage("");

    const result = await dispatch(verify_login(code));
    if (verify_login.fulfilled.match(result)) {
      const user = result.payload;
      router.push(
        role === "supervisor"
          ? "/supervisor/dashboard"
          : role === "operator"
            ? "/operative/dashboard"
            : user.onboarding_step === "complete"
              ? "/admin/dashboard"
              : "/admin/onboarding",
      );
      return;
    }

    // Wrong code or expired sign-in: let them try again (or go back to the password step).
    submittingRef.current = false;
    setDigits(["", "", "", "", "", ""]);
    setBackupCode("");
    digits_ref.current = ["", "", "", "", "", ""];
    if (result.payload?.startsWith("Your sign-in session expired")) {
      router.replace(switchAccountPath);
      return;
    }
    inputRefs.current[0]?.focus();
  };

  const switchAccountPath = role === "supervisor" ? "/supervisor/login" : role === "operator" ? "/operative/login" : "/login";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (use_backup_code) {
      if (!backup_code.trim()) {
        setFormMessage("Enter one of your backup codes.");
        return;
      }
      void submitCode(backup_code.trim());
      return;
    }
    if (digits.some((digit) => !digit)) {
      setFormMessage("Enter all 6 digits of your authenticator code.");
      return;
    }

    void submitCode(digits_ref.current.join(""));
  };

  useEffect(() => {
    // The password step keeps its proof in memory only, so a reload (or a direct visit) starts over.
    dispatch(clear_auth_error());
    if (!pending_login) {
      router.replace(switchAccountPath);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- check once on mount; the proof is cleared after a successful sign-in
  }, []);

  useEffect(() => {
    inputRefs.current[activeIndex]?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- focus the first empty digit on mount only
  }, []);

  return (
    <form className={`${styles.form} ${styles.verifyForm}`} onSubmit={handleSubmit}>
      <div className={styles.formHeader}>
        <h1>{name ? `Good morning, ${name}` : "Welcome back"}</h1>
        <p>Enter the 6-digit code from your authenticator app.</p>
      </div>

      {use_backup_code ? (
        <input
          className={styles.backupCodeInput}
          aria-label="Backup code"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="XXXX-XXXX"
          value={backup_code}
          onChange={(event) => setBackupCode(event.target.value)}
        />
      ) : null}

      <div className={styles.pinField} aria-label="Authenticator code" hidden={use_backup_code}>
        <div className={styles.pinRow}>
          {digits.map((digit, index) => (
            <span key={index} className={`${styles.pinSlot} ${digit ? styles.pinSlotFilled : ""} ${index === activeIndex ? styles.pinSlotActive : ""}`}>
              {digit ? <i /> : null}
              <CodeInput
                index={index}
                value={digit}
                active={index === activeIndex}
                required={!use_backup_code}
                inputRef={(element) => { inputRefs.current[index] = element; }}
                onChange={(value) => updateDigit(index, value)}
                onKeyDown={(event) => handleKeyDown(index, event)}
                onPaste={handlePaste}
              />
            </span>
          ))}
        </div>
      </div>

      <button className={styles.submitButton} type="submit" disabled={verifying}>{verifying ? "Checking…" : "Log in"}</button>

      {formMessage || server_error ? <p className={styles.formError} role="alert">{formMessage || server_error}</p> : null}

      <button
        className={styles.backupToggle}
        type="button"
        onClick={() => {
          setUseBackupCode((current) => !current);
          setFormMessage("");
          dispatch(clear_auth_error());
        }}
      >
        {use_backup_code ? "Use my authenticator app instead" : "Use a backup code instead"}
      </button>

      <div className={styles.keypad} aria-label="Authenticator code keypad" hidden={use_backup_code}>
        {keypadKeys.map((key, index) => {
          if (!key) {
            return <span key={`spacer-${index}`} className={styles.keypadSpacer} />;
          }

          if (key === "backspace") {
            return (
              <button key={key} className={styles.keypadKey} type="button" aria-label="Delete" onClick={removeDigit}>
                ⌫
              </button>
            );
          }

          return (
            <button key={key} className={styles.keypadKey} type="button" onClick={() => appendDigit(key)}>
              {key}
            </button>
          );
        })}
      </div>

      <p className={styles.switchAccount}>
        Not {name || "you"}? <Link href={switchAccountPath} onClick={() => dispatch(login_cancelled())}>Switch account</Link>
      </p>
    </form>
  );
}

/** Where someone lands once their authenticator is connected: invited people skip company onboarding. */
function home_path_for(user: AuthUser | null): string {
  if (user?.role === "supervisor") return "/supervisor/dashboard";
  if (user?.role === "operator") return "/operative/dashboard";
  return user?.onboarding_step === "complete" ? "/admin/dashboard" : "/admin/onboarding?step=1";
}

function SetupFlow({ role }: { role: AuthRole }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const is_hydrated = useAppSelector((state) => state.auth.hydrated);
  const session_token = useAppSelector((state) => state.auth.token);
  const session_user = useAppSelector((state) => state.auth.user);
  const is_connected = Boolean(session_user?.authenticator_enabled);
  const is_confirming = useAppSelector((state) => state.auth.status === "loading");
  const authenticator_setup = useAppSelector((state) => state.onboarding.authenticator_setup);
  const setup_error = useAppSelector((state) => state.onboarding.setup_error);
  const [confirm_code, set_confirm_code] = useState("");
  const manual_key = authenticator_setup?.manual_key ?? "";
  const otpauth_uri = authenticator_setup?.otpauth_uri ?? "";
  const backup_code_list = authenticator_setup?.backup_codes ?? [];
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [savedCodes, setSavedCodes] = useState(false);
  const [downloadedCodes, setDownloadedCodes] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [keyCopied, setKeyCopied] = useState(false);
  const [thumb, setThumb] = useState({ height: 40, top: 0, visible: false });
  const canContinue = downloadedCodes && savedCodes && Boolean(authenticator_setup) && /^\d{6}$/.test(confirm_code);

  useEffect(() => {
    if (!is_hydrated) return;
    if (!session_token) {
      router.replace(role === "supervisor" ? "/supervisor/login" : role === "operator" ? "/operative/login" : "/signup");
      return;
    }
    if (is_connected) {
      router.replace(home_path_for(session_user));
      return;
    }
    void dispatch(load_authenticator_setup());
  }, [is_hydrated, session_token, is_connected, session_user, role, dispatch, router]);

  const updateScrollbar = () => {
    const node = scrollRef.current;
    if (!node) return;

    const { clientHeight, scrollHeight, scrollTop } = node;
    const canScroll = scrollHeight > clientHeight + 1;
    if (!canScroll) {
      setThumb({ height: Math.max(clientHeight, 32), top: 0, visible: true });
      return;
    }

    const height = Math.max(32, (clientHeight / scrollHeight) * clientHeight);
    const maxTop = clientHeight - height;
    const top = (scrollTop / (scrollHeight - clientHeight)) * maxTop;
    setThumb({ height, top, visible: true });
  };

  useEffect(() => {
    const node = scrollRef.current;
    const content = contentRef.current;
    if (!node) return;

    updateScrollbar();
    const observer = new ResizeObserver(() => updateScrollbar());
    observer.observe(node);
    if (content) observer.observe(content);
    window.addEventListener("resize", updateScrollbar);
    const frame = window.requestAnimationFrame(() => updateScrollbar());
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScrollbar);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const copyManualKey = async () => {
    try {
      await navigator.clipboard.writeText(manual_key);
      setKeyCopied(true);
      window.setTimeout(() => setKeyCopied(false), 1800);
    } catch {
      setFormMessage("Could not copy the key. Please copy it manually.");
    }
  };

  const downloadBackupCodes = () => {
    const contents = [
      "PureHive ESG backup codes",
      "Keep these codes somewhere safe.",
      "",
      ...backup_code_list,
      "",
    ].join("\n");
    const blob = new Blob([contents], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "purehive-backup-codes.txt";
    link.click();
    URL.revokeObjectURL(url);
    setDownloadedCodes(true);
    setFormMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!downloadedCodes) {
      setFormMessage("Download your backup codes before continuing.");
      return;
    }
    if (!savedCodes) {
      setFormMessage("Confirm you've saved your backup codes before continuing.");
      return;
    }

    const result = await dispatch(confirm_authenticator(confirm_code));
    if (confirm_authenticator.fulfilled.match(result)) {
      router.push(home_path_for(result.payload));
    } else {
      setFormMessage(result.payload ?? "Could not confirm the code. Please try again.");
    }
  };

  return (
    <form className={`${styles.form} ${styles.setupForm}`} onSubmit={handleSubmit}>
      <div className={styles.setupScrollShell}>
        <div className={styles.setupScroll} ref={scrollRef} onScroll={updateScrollbar}>
          <div className={styles.setupScrollContent} ref={contentRef}>
            <div className={styles.formHeader}>
              <h1>Connect your authenticator app</h1>
              <p>Use an authenticator app to keep your PureHive account secure.</p>
            </div>

            <div className={styles.setupSteps}>
              <div className={styles.setupStep}>
                <span className={styles.stepNumber}>1</span>
                <div>
                  <strong>Scan this QR code</strong>
                  <p>Open Google Authenticator or another authenticator app and scan the code.</p>
                </div>
              </div>

              <div className={styles.qrPanel}>
                <QrCode uri={otpauth_uri} />
                <div className={styles.manualKey}>
                  <span>Can&apos;t scan? Enter this key manually</span>
                  <div className={styles.manualKeyRow}>
                    <strong>{manual_key || "Generating…"}</strong>
                    <button
                      className={styles.copyKeyButton}
                      type="button"
                      aria-label={keyCopied ? "Key copied" : "Copy setup key"}
                      onClick={() => void copyManualKey()}
                    >
                      <CopyIcon />
                      <span>{keyCopied ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className={styles.setupStep}>
                <span className={styles.stepNumber}>2</span>
                <div>
                  <strong>Save your backup codes</strong>
                  <p>Keep these codes somewhere safe in case you lose access to your authenticator app.</p>
                </div>
              </div>

              <div className={styles.backupCodes} aria-label="Backup codes">
                {backup_code_list.map((code) => <code key={code}>{code}</code>)}
              </div>

              <button className={styles.downloadCodesButton} type="button" onClick={downloadBackupCodes}>
                <DownloadIcon />
                {downloadedCodes ? "Backup codes downloaded" : "Download backup codes"}
              </button>

              <>
                  <div className={styles.setupStep}>
                    <span className={styles.stepNumber}>3</span>
                    <div>
                      <strong>Enter the 6-digit code</strong>
                      <p>Type the code your authenticator app shows to confirm it&apos;s connected.</p>
                    </div>
                  </div>
                  <input
                    className={styles.confirmCodeInput}
                    aria-label="6-digit authenticator code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="123456"
                    value={confirm_code}
                    onChange={(event) => set_confirm_code(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  />
              </>
            </div>
          </div>
        </div>

        {thumb.visible ? (
          <div className={styles.setupScrollbar} aria-hidden="true">
            <div
              className={styles.setupScrollbarThumb}
              style={{ height: `${thumb.height}px`, transform: `translateY(${thumb.top}px)` }}
            />
          </div>
        ) : null}
      </div>

      <div className={styles.setupFooter}>
        <label className={styles.savedCodes} htmlFor="saved-backup-codes">
          <input
            id="saved-backup-codes"
            type="checkbox"
            checked={savedCodes}
            disabled={!downloadedCodes}
            onChange={(event) => setSavedCodes(event.target.checked)}
          />
          <span className={styles.savedCodesBox} aria-hidden="true">
            <img src="/assets/signup/check.svg" alt="" />
          </span>
          <em>I&apos;ve saved my backup codes</em>
        </label>

        <button className={styles.submitButton} type="submit" disabled={!canContinue || is_confirming}>
          {is_confirming ? "Checking code…" : "Continue to workspace"}
        </button>

        {formMessage || setup_error ? <p className={styles.formMessage} role="status">{formMessage || setup_error}</p> : null}
      </div>
    </form>
  );
}

export default function AuthenticatorFlow({ mode, name, role = "admin" }: { mode: "verify" | "setup"; name: string; role?: AuthRole }) {
  return (
    <div className={styles.page}>
      <AuthBrandPanel />
      <main className={styles.formArea}>
        <MobileAuthHeader />
        {mode === "setup" ? <SetupFlow role={role} /> : <VerifyFlow name={name} role={role} />}
      </main>
    </div>
  );
}
