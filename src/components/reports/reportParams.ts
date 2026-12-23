/** Helpers shared by the report steps: dates the wizard shows ("1 Dec 2025") and the dates the API wants ("2025-12-01"). */

const month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "1 Dec 2025" for a date. */
export const show_date = (date: Date): string => `${date.getDate()} ${month_names[date.getMonth()]} ${date.getFullYear()}`;

/** "2025-12-01" from text the wizard shows; null when it cannot be read. */
export const to_api_date = (text: string): string | null => {
  const parsed = new Date(`${text} 12:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
};

/** The quick periods, worked out from today. */
export const period_presets = (today: Date): Record<string, [string, string]> => {
  const year = today.getFullYear();
  const month = today.getMonth();
  const monday = new Date(today.getFullYear(), month, today.getDate() - ((today.getDay() + 6) % 7));
  const quarter_start = Math.floor(month / 3) * 3 - 3;
  return {
    "This week": [show_date(monday), show_date(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6))],
    "Last month": [show_date(new Date(year, month - 1, 1)), show_date(new Date(year, month, 0))],
    "This month": [show_date(new Date(year, month, 1)), show_date(new Date(year, month + 1, 0))],
    "Last quarter": [show_date(new Date(year, quarter_start, 1)), show_date(new Date(year, quarter_start + 3, 0))],
  };
};

export type ReportContents = { summary: boolean; gaps: boolean; activities: boolean; corrective_actions: boolean; approvals: boolean; photos: "none" | "one" | "four" | "all" };

export const photo_value: Record<string, ReportContents["photos"]> = { None: "none", "1 sample": "one", "Up to 4": "four", "All (appendix)": "all" };
