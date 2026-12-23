/** Shows a count or figure with thousands separators (1,000 / 19,738). Non-numbers and missing values come back as "—" or the text unchanged. */
export function fmt_number(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number.toLocaleString("en-GB", { maximumFractionDigits: 2 }) : String(value);
}

/** Like fmt_number, but for plain counts (no decimals are ever kept). */
export function fmt_count(value: number | null | undefined): string {
  return value === null || value === undefined || !Number.isFinite(value) ? "0" : Math.round(value).toLocaleString("en-GB");
}
