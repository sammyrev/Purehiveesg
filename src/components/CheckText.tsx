import { Fragment } from "react";

/** Renders text that contains "✓" markers with a proper check icon instead of the font's glyph. */
export function CheckText({ text }: { text: string }) {
  const parts = text.split("✓");
  return <>{parts.map((part, index) => <Fragment key={index}>
    {index > 0 ? <svg aria-label="verified" role="img" viewBox="0 0 16 16" width="1.05em" height="1.05em" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", margin: "0 0.02em", color: "#55516a", verticalAlign: "-0.18em" }}><path d="m3.5 8.5 3 3 6-7" /></svg> : null}
    {part}
  </Fragment>)}</>;
}
