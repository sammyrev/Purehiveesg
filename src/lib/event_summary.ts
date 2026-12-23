/** WHAT: turns an audit event's summary (the API sends an object, older code expected text) into one readable line, or null when there is nothing to show. */
export const summary_text = (summary: unknown): string | null => {
  if (summary === null || summary === undefined || summary === "") return null;
  if (typeof summary === "string") return summary;
  if (typeof summary === "number" || typeof summary === "boolean" || typeof summary === "bigint") return String(summary);
  if (typeof summary !== "object") return null;
  const data = summary as Record<string, unknown>;
  const parts: string[] = [];
  const text = (key: string): string | null => {
    const value = data[key];
    return typeof value === "string" && value ? value : null;
  };
  const lead = text("title") ?? text("name") ?? text("reference");
  if (lead) parts.push(lead);
  if (typeof data.new_gaps === "number") parts.push(`${data.new_gaps} new gap${data.new_gaps === 1 ? "" : "s"}`);
  const priority = text("priority");
  if (priority) parts.push(`${priority} priority`);
  if (typeof data.revision_number === "number") parts.push(`revision ${data.revision_number}`);
  const reason = text("reason");
  if (reason) parts.push(reason);
  const cause = text("cause");
  if (cause) parts.push(cause.replace(/_/g, " "));
  return parts.length ? parts.join(" · ") : null;
};
