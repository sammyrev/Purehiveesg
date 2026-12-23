"use client";

import styles from "@/app/admin/dashboard/page.module.css";
import { useAppDispatch } from "@/store/hooks";
import { open_intro } from "@/store/intro_slice";

/** A question-mark button in the top bar that reopens the "How PureHive works" walkthrough for the person's role. */
export function HelpButton() {
  const dispatch = useAppDispatch();
  return (
    <button
      className={styles.notification}
      type="button"
      aria-label="How PureHive works"
      title="How PureHive works"
      onClick={() => dispatch(open_intro())}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#55516a"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8" />
        <path d="M12 16.8h.01" />
      </svg>
    </button>
  );
}
