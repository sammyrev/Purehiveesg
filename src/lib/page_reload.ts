let reload_checked = false;

/**
 * WHAT: true once, when this browser page was loaded by a reload (F5 or the reload button).
 * Moving between screens afterwards is not a reload, so later calls return false.
 */
export const consume_page_reload = (): boolean => {
  if (reload_checked || typeof window === "undefined") return false;
  reload_checked = true;
  const [navigation] = performance.getEntriesByType("navigation");
  return (navigation as PerformanceNavigationTiming | undefined)?.type === "reload";
};
