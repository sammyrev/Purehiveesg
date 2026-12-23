"use client";

import { useEffect, useMemo, useState } from "react";

export const page_size_options = [10, 25, 50, 100];
export const default_page_size = 10;

export type PaginationState = {
  page: number;
  page_size: number;
  sizes?: number[];
  total: number;
  page_count: number;
  from: number;
  to: number;
  set_page: (page: number) => void;
  set_page_size: (size: number) => void;
};

/** Pure page maths: keeps the page inside 1..page_count and gives the 1-based range being shown. */
function measure(page: number, page_size: number, total: number) {
  const page_count = Math.max(1, Math.ceil(total / page_size));
  const current = Math.min(Math.max(1, page), page_count);
  return { page: current, page_count, from: total === 0 ? 0 : (current - 1) * page_size + 1, to: Math.min(current * page_size, total) };
}

/**
 * Client-side pagination for a list that is already loaded.
 * `reset_key` should change whenever the filters or search change, so the list jumps back to page 1.
 * Pass `sizes` to offer different page sizes (the first is the default), e.g. multiples of a grid's column count.
 */
export function usePagination<T>(rows: T[], reset_key = "", sizes?: number[]): PaginationState & { rows: T[] } {
  const [page, set_page_raw] = useState(1);
  const [page_size, set_size_raw] = useState(sizes?.[0] ?? default_page_size);
  const [seen_key, set_seen_key] = useState(reset_key);
  if (seen_key !== reset_key) { set_seen_key(reset_key); set_page_raw(1); }
  const view = measure(page, page_size, rows.length);
  const visible = useMemo(() => rows.slice((view.page - 1) * page_size, view.page * page_size), [rows, view.page, page_size]);
  return {
    ...view,
    page_size,
    sizes,
    total: rows.length,
    rows: visible,
    set_page: (next) => set_page_raw(next),
    set_page_size: (size) => { set_size_raw(size); set_page_raw(1); }
  };
}

/** Server-side pagination: holds the page and size to put in the request, and measures the response total. */
export function useServerPagination(total: number, reset_key = ""): PaginationState {
  const [page, set_page_raw] = useState(1);
  const [page_size, set_size_raw] = useState(default_page_size);
  const [seen_key, set_seen_key] = useState(reset_key);
  if (seen_key !== reset_key) { set_seen_key(reset_key); set_page_raw(1); }
  const view = measure(page, page_size, total);
  return {
    ...view,
    page: page,
    page_size,
    total,
    set_page: (next) => set_page_raw(next),
    set_page_size: (size) => { set_size_raw(size); set_page_raw(1); }
  };
}

/** Returns `value` after it has stopped changing for `delay_ms` (so typing in a search box does not call the server on every key). */
export function useDebounced<T>(value: T, delay_ms = 350): T {
  const [settled, set_settled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => set_settled(value), delay_ms);
    return () => window.clearTimeout(timer);
  }, [value, delay_ms]);
  return settled;
}

/** Keeps showing the last loaded page while the next one is loading, so the table does not flash empty between pages. */
export function useKeepPrevious<T>(value: T | null): T | null {
  const [kept, set_kept] = useState<T | null>(value);
  if (value && value !== kept) set_kept(value);
  return value ?? kept;
}
