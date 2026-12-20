/* eslint-disable @next/next/no-img-element -- Local SVG and logo assets from the referenced design. */
"use client";

import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import styles from "./page.module.css";

const manualSetupKey = "PURE-HIVE-7K4D-2Q7M";
const totpSecret = manualSetupKey.replace(/-/g, "");
const totpUri = `otpauth://totp/${encodeURIComponent("PureHive ESG")}:${encodeURIComponent("demo.admin@purehive.test")}?secret=${totpSecret}&issuer=${encodeURIComponent("PureHive ESG")}&algorithm=SHA1&digits=6&period=30`;
const backupCodes = ["PH7K-4D2Q", "9M3F-X8LA", "Q6TR-2VNP", "K4DW-7H9C", "B8ZM-5QRL", "N2GX-6K4P", "R7CT-3WFM", "L5VP-8J2S"];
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

function QrCode() {
  const [qrDataUrl, setQrDataUrl] = useState("");

  useEffect(() => {
    let cancelled = false;

    void QRCode.toDataURL(totpUri, {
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
  }, []);

  if (!qrDataUrl) {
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

function CodeInput({ value, onChange, onKeyDown, onPaste, inputRef, index }: {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  inputRef: (element: HTMLInputElement | null) => void;
  index: number;
  active: boolean;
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
      required
    />
  );
}

function VerifyFlow({ name, role }: { name: string; role: AuthRole }) {
  const router = useRouter();
  const [digits, setDigits] = useState(["2", "4", "6", "8", "1", "3"]);
  const [formMessage, setFormMessage] = useState("");
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const submittingRef = useRef(false);
  const hasMountedRef = useRef(false);

  const filledCount = digits.filter(Boolean).length;
  const activeIndex = Math.min(filledCount, 5);

  const updateDigit = (index: number, value: string) => {
    const nextDigit = value.replace(/\D/g, "").slice(-1);
    setDigits((current) => current.map((digit, digitIndex) => digitIndex === index ? nextDigit : digit));
    if (nextDigit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const appendDigit = (value: string) => {
    setDigits((current) => {
      const index = current.findIndex((digit) => !digit);
      if (index === -1) return current;
      return current.map((digit, digitIndex) => digitIndex === index ? value : digit);
    });
  };

  const removeDigit = () => {
    setDigits((current) => {
      const index = current.map(Boolean).lastIndexOf(true);
      if (index === -1) return current;
      return current.map((digit, digitIndex) => digitIndex === index ? "" : digit);
    });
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

    setDigits(Array.from({ length: 6 }, (_, index) => pasted[index] ?? ""));
    inputRefs.current[Math.min(pasted.length, 6) - 1]?.focus();
  };

  const completeSignIn = () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    router.push(role === "supervisor" ? "/supervisor/dashboard" : role === "operator" ? "/operator/dashboard" : "/admin/dashboard");
  };

  const switchAccountPath = role === "supervisor" ? "/supervisor/login" : role === "operator" ? "/operator/login" : "/login";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (digits.some((digit) => !digit)) {
      setFormMessage("Enter all 6 digits of your authenticator code.");
      return;
    }

    completeSignIn();
  };

  useEffect(() => {
    inputRefs.current[activeIndex]?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- focus the first empty digit on mount only
  }, []);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (typeof window === "undefined" || window.matchMedia("(max-width: 700px)").matches === false) {
      return;
    }
    if (!digits.every(Boolean)) return;
    completeSignIn();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- auto-submit on mobile when PIN is complete
  }, [digits]);

  return (
    <form className={`${styles.form} ${styles.verifyForm}`} onSubmit={handleSubmit}>
      <div className={styles.formHeader}>
        <h1>Good morning, {name}</h1>
        <p>Enter the 6-digit code from your authenticator app.</p>
      </div>

      <div className={styles.pinField} aria-label="Authenticator code">
        <div className={styles.pinRow}>
          {digits.map((digit, index) => (
            <span key={index} className={`${styles.pinSlot} ${digit ? styles.pinSlotFilled : ""} ${index === activeIndex ? styles.pinSlotActive : ""}`}>
              {digit ? <i /> : null}
              <CodeInput
                index={index}
                value={digit}
                active={index === activeIndex}
                inputRef={(element) => { inputRefs.current[index] = element; }}
                onChange={(value) => updateDigit(index, value)}
                onKeyDown={(event) => handleKeyDown(index, event)}
                onPaste={handlePaste}
              />
            </span>
          ))}
        </div>
      </div>

      <button className={styles.submitButton} type="submit">Log in</button>

      {formMessage ? <p className={styles.formMessage} role="status">{formMessage}</p> : null}

      <div className={styles.keypad} aria-label="Authenticator code keypad">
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
        Not {name}? <Link href={switchAccountPath}>Switch account</Link>
      </p>
    </form>
  );
}

function SetupFlow({ role }: { role: AuthRole }) {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [savedCodes, setSavedCodes] = useState(false);
  const [downloadedCodes, setDownloadedCodes] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [keyCopied, setKeyCopied] = useState(false);
  const [thumb, setThumb] = useState({ height: 40, top: 0, visible: false });
  const canContinue = downloadedCodes && savedCodes;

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
      await navigator.clipboard.writeText(manualSetupKey);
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
      ...backupCodes,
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!downloadedCodes) {
      setFormMessage("Download your backup codes before continuing.");
      return;
    }
    if (!savedCodes) {
      setFormMessage("Confirm you've saved your backup codes before continuing.");
      return;
    }

    router.push(role === "supervisor" ? "/supervisor/dashboard" : role === "operator" ? "/operator/dashboard" : "/admin/onboarding?step=1");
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
                <QrCode />
                <div className={styles.manualKey}>
                  <span>Can&apos;t scan? Enter this key manually</span>
                  <div className={styles.manualKeyRow}>
                    <strong>{manualSetupKey}</strong>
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
                {backupCodes.map((code) => <code key={code}>{code}</code>)}
              </div>

              <button className={styles.downloadCodesButton} type="button" onClick={downloadBackupCodes}>
                <DownloadIcon />
                {downloadedCodes ? "Backup codes downloaded" : "Download backup codes"}
              </button>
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

        <button className={styles.submitButton} type="submit" disabled={!canContinue}>
          Continue to workspace
        </button>

        {formMessage ? <p className={styles.formMessage} role="status">{formMessage}</p> : null}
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
