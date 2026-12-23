"use client";

import { useEffect, useRef, useState } from "react";
import { fmt_count } from "@/lib/format";
import { page_size_options, type PaginationState } from "@/lib/use_pagination";
import styles from "./Pagination.module.css";

const menu_gap = 6;
const option_height = 34;

/** Rows-per-page picker. The menu is fixed-positioned so cards with hidden overflow don't clip it, and opens upwards near the bottom of the screen. */
function PageSizeMenu({ value, sizes, onChange }: { value: number; sizes: number[]; onChange: (size: number) => void }) {
  const [position, setPosition] = useState<{ left: number; top?: number; bottom?: number; minWidth: number } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!position) return;
    const close = (event?: Event) => {
      if (event && wrapRef.current?.contains(event.target as Node)) return;
      setPosition(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPosition(null);
    };
    const handleResize = () => close();
    document.addEventListener("mousedown", close);
    document.addEventListener("touchstart", close);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("touchstart", close);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", close, true);
    };
  }, [position]);

  const toggle = (button: HTMLButtonElement) => {
    if (position) return setPosition(null);
    const rect = button.getBoundingClientRect();
    const menu_height = sizes.length * option_height + 12;
    const opens_up = rect.bottom + menu_gap + menu_height > window.innerHeight && rect.top > menu_height;
    setPosition(opens_up
      ? { left: rect.left, bottom: window.innerHeight - rect.top + menu_gap, minWidth: rect.width }
      : { left: rect.left, top: rect.bottom + menu_gap, minWidth: rect.width });
  };

  const choose = (size: number) => {
    onChange(size);
    setPosition(null);
  };

  return <div className={styles.sizeWrap} ref={wrapRef}>
    <button className={styles.sizeButton} type="button" aria-haspopup="listbox" aria-expanded={Boolean(position)} aria-label="Rows per page" onClick={(event) => toggle(event.currentTarget)}>
      {value}
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    {position ? <div className={styles.sizeMenu} role="listbox" style={position}>
      {sizes.map((size) => <button key={size} type="button" role="option" aria-selected={size === value} onClick={() => choose(size)}>{size}</button>)}
    </div> : null}
  </div>;
}

/** Rows-per-page, range text, and Previous / Next controls. Shown under every table; the buttons disable at the ends. */
export function Pagination({ state, noun = "items" }: { state: PaginationState; noun?: string }) {
  const { page, page_count, page_size, total, from, to } = state;
  return (
    <nav className={styles.pagination} aria-label={`${noun} pages`}>
      <div className={styles.size}>
        <span>Rows per page</span>
        <PageSizeMenu value={page_size} sizes={state.sizes ?? page_size_options} onChange={state.set_page_size} />
      </div>
      <p className={styles.range} aria-live="polite">{total === 0 ? `No ${noun}` : `Showing ${from}–${to} of ${total.toLocaleString("en-GB")}`}</p>
      <div className={styles.buttons}>
        <button type="button" disabled={page <= 1} onClick={() => state.set_page(page - 1)}>Previous</button>
        <span>Page {fmt_count(page)} of {fmt_count(page_count)}</span>
        <button type="button" disabled={page >= page_count} onClick={() => state.set_page(page + 1)}>Next</button>
      </div>
    </nav>
  );
}
