"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "@/app/admin/dashboard/page.module.css";
import { ApiError, api_request, new_idempotency_key, upload_private_file } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";
import { run_in_background } from "@/lib/background";

type IconName = "check" | "chevron-down" | "chevron-left" | "message" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  message: <path d="M20 15a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9Z" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

const sections: Array<[RegExp, string]> = [
  [/\/sites/, "Sites"],
  [/\/evidence-mapping/, "Evidence mapping"],
  [/\/evidence/, "Evidence"],
  [/\/issues/, "Issues"],
  [/\/contracts/, "Contracts"],
  [/\/reports/, "Reports"],
  [/\/audit-history/, "Audit history"],
  [/\/team/, "Team & roles"],
];

function sectionForPath(pathname: string) {
  return sections.find(([pattern]) => pattern.test(pathname))?.[1] ?? "Dashboard";
}

const type_to_category: Record<string, string> = { Broken: "bug", Confusing: "confusing", "Missing feature": "idea", Idea: "idea" };

export function FeedbackModal({ onClose }: { onClose: () => void }) {
  const detected = sectionForPath(usePathname() ?? "");
  const detectedLabel = `${detected} (detected automatically)`;
  const locationOptions = [
    detectedLabel,
    ...["Dashboard", "Sites", "Evidence", "Issues", "Reports"].filter((option) => option !== detected),
  ];
  const [rating, setRating] = useState(4);
  const [type, setType] = useState("Confusing");
  const [location, setLocation] = useState(detectedLabel);
  const [locationOpen, setLocationOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const token = useAppSelector((state) => state.auth.token);
  const picker = useRef<HTMLInputElement>(null);

  /** Sends the feedback; a chosen screenshot is uploaded first and its link goes in the body. */
  const send = async () => {
    setBusy(true);
    setProblem(null);
    try {
      const screenshot_url = screenshot ? await upload_private_file(screenshot, "feedback_screenshot", token) : null;
      await api_request("/api/feedback", {
        method: "POST",
        token,
        headers: { "Idempotency-Key": new_idempotency_key() },
        body: {
          rating,
          category: type_to_category[type] ?? "other",
          message: message.trim(),
          screen: location.split(" (")[0],
          device: navigator.userAgent.slice(0, 200),
          screenshot_url,
        },
      });
      setSent(true);
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "We couldn't send that. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className={styles.modalScrim} role="presentation" onMouseDown={onClose}>
      <section
        className={styles.feedbackModal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className={styles.feedbackModalHeader}>
          <div>
            <h2 id="feedback-title">
              <span className={styles.desktopFeedbackTitle}>Share pilot feedback</span>
              <span className={styles.mobileFeedbackTitle}>Pilot feedback</span>
            </h2>
            <p>Goes straight to the PureHive team. Takes about a minute.</p>
          </div>
          <button className={styles.feedbackClose} type="button" aria-label="Close feedback dialog" onClick={onClose}>
            <span className={styles.desktopFeedbackClose}>
              <Icon name="x" size={18} />
            </span>
            <span className={styles.mobileFeedbackClose}>
              <Icon name="chevron-left" size={20} />
            </span>
          </button>
        </header>
        <div className={styles.feedbackBody}>
          <fieldset className={styles.feedbackGroup}>
            <legend>How easy was what you were just doing?</legend>
            <div className={styles.ratingGrid}>
              {[
                { value: 1, label: "Very hard" },
                { value: 2, label: "Hard" },
                { value: 3, label: "OK" },
                { value: 4, label: "Easy" },
                { value: 5, label: "Very easy" },
              ].map((option) => (
                <button
                  key={option.value}
                  className={`${styles.ratingOption} ${rating === option.value ? styles.ratingSelected : ""}`}
                  type="button"
                  onClick={() => setRating(option.value)}
                >
                  <strong>{option.value}</strong>
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
            <div className={styles.feedbackRatingScale}>
              <span>Very hard</span>
              <span>Very easy</span>
            </div>
          </fieldset>
          <fieldset className={styles.feedbackGroup}>
            <legend>What kind of feedback?</legend>
            <div className={styles.feedbackChips}>
              {["Broken", "Confusing", "Missing feature", "Idea"].map((option) => (
                <button
                  key={option}
                  className={`${styles.feedbackChip} ${type === option ? styles.feedbackChipSelected : ""}`}
                  type="button"
                  onClick={() => setType(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
          <div className={styles.feedbackField}>
            <label htmlFor="feedback-location">Where were you?</label>
            <div className={styles.feedbackSelectWrap}>
              <button
                id="feedback-location"
                className={styles.feedbackSelect}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={locationOpen}
                onClick={() => setLocationOpen((current) => !current)}
              >
                <span className={styles.feedbackLocationDesktop}>{location}</span>
                <span className={styles.feedbackLocationMobile}>{location.replace("(detected automatically)", "(detected)")}</span>
                <Icon name="chevron-down" size={18} />
              </button>
              {locationOpen ? (
                <div className={styles.feedbackSelectMenu} role="listbox">
                  {locationOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="option"
                      aria-selected={location === option}
                      onClick={() => {
                        setLocation(option);
                        setLocationOpen(false);
                      }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <div className={styles.feedbackField}>
            <label htmlFor="feedback-message">Tell us more</label>
            <textarea
              className={styles.feedbackMessageDesktop}
              id="feedback-message"
              value={message}
              placeholder="What happened, and what did you expect?"
              onChange={(event) => setMessage(event.target.value)}
            />
            <textarea
              className={styles.feedbackMessageMobile}
              aria-label="Tell us more"
              value={message}
              placeholder="What happened?"
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>
          <input
            ref={picker}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              setScreenshot(event.target.files?.[0] ?? null);
              event.target.value = "";
            }}
          />
          <label className={styles.feedbackToggleRow}>
            <button
              className={`${styles.feedbackCheckbox} ${screenshot ? styles.feedbackCheckboxChecked : ""}`}
              type="button"
              role="checkbox"
              aria-checked={Boolean(screenshot)}
              onClick={() => (screenshot ? setScreenshot(null) : picker.current?.click())}
            >
              {screenshot ? <Icon name="check" size={14} /> : null}
            </button>
            <span>{screenshot ? `Attached: ${screenshot.name}` : "Attach a screenshot"}</span>
          </label>
          {problem ? <p role="alert">{problem}</p> : null}
          {sent ? <p role="status">Thank you. Your feedback has been sent to the PureHive team.</p> : null}
        </div>
        <footer className={styles.feedbackFooter}>
          <span />
          <button className={styles.feedbackCancel} type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className={styles.feedbackSubmit}
            type="button"
            disabled={busy || message.trim().length < 3}
            onClick={() => (sent ? onClose() : run_in_background(send()))}
          >
            <Icon name="message" size={18} />
            {sent ? "Close" : busy ? "Sending…" : "Send feedback"}
          </button>
        </footer>
      </section>
    </div>
  );
}
