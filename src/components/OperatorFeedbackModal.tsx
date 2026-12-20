"use client";

import { useEffect, useState, type ReactNode } from "react";
import styles from "./OperatorFeedbackModal.module.css";

type IconName = "alert" | "check-circle" | "clock" | "message" | "pin" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "check-circle": <path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM9 12l2 2 4-4" />,
  clock: <path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 7v5l3 2" />,
  message: <path d="M20 15a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9Z" />,
  pin: <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const ratings: Array<{ id: "easy" | "ok" | "hard"; label: string; icon: IconName }> = [
  { id: "easy", label: "Easy", icon: "check-circle" },
  { id: "ok", label: "OK", icon: "clock" },
  { id: "hard", label: "Hard", icon: "alert" },
];

export function OperatorFeedbackModal({ onClose }: { onClose: () => void }) {
  const [rating, setRating] = useState<"easy" | "ok" | "hard" | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const canSend = rating !== null || message.trim().length > 0;

  return (
    <div className={styles.scrim} role="presentation" onMouseDown={onClose}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="quick-feedback-title" onMouseDown={(event) => event.stopPropagation()}>
        <span className={styles.grabber} aria-hidden="true" />
        <header className={styles.header}>
          <h2 id="quick-feedback-title">Quick feedback</h2>
          <button className={styles.close} type="button" aria-label="Close feedback" onClick={onClose}><Icon name="x" size={16} /></button>
        </header>

        <div className={styles.ratings} role="radiogroup" aria-label="How was it?">
          {ratings.map((option) => (
            <button className={`${styles.rating} ${styles[`rating_${option.id}`]} ${rating === option.id ? styles.ratingOn : ""}`} type="button" role="radio" aria-checked={rating === option.id} key={option.id} onClick={() => setRating(option.id)}>
              <Icon name={option.icon} size={16} />
              <span>{option.label}</span>
            </button>
          ))}
        </div>

        <label className={styles.label} htmlFor="quick-feedback-message">What happened?</label>
        <textarea id="quick-feedback-message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="e.g. Photo upload was slow in the basement." rows={3} />

        <p className={styles.attach}><Icon name="pin" size={13} /><span className={styles.desktopOnly}>We&apos;ll attach: screen, site and device</span><span className={styles.mobileOnly}>We&apos;ll attach: screen, site and phone model</span></p>

        <footer className={styles.footer}>
          <button className={styles.cancel} type="button" onClick={onClose}>Cancel</button>
          <button className={styles.send} type="button" disabled={!canSend} onClick={onClose}><Icon name="message" size={16} />Send</button>
        </footer>
      </section>
    </div>
  );
}
