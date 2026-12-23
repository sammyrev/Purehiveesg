"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

/** The last-resort error page. It reports the crash to Sentry and lets the person try again. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif", color: "#120048", background: "#f8f6f4" }}>
        <main style={{ display: "grid", minHeight: "100vh", placeItems: "center", padding: 24, textAlign: "center" }}>
          <div style={{ maxWidth: 420 }}>
            <h1 style={{ fontSize: 24, fontWeight: 500, margin: "0 0 8px" }}>Something went wrong</h1>
            <p style={{ color: "#55516a", fontSize: 14, lineHeight: "20px", margin: "0 0 20px" }}>We&apos;ve been told about the problem. Please try again.</p>
            <button type="button" onClick={reset} style={{ height: 40, padding: "0 20px", border: 0, borderRadius: 999, background: "#407bff", color: "#fff", cursor: "pointer", font: "500 14px/18px inherit" }}>Try again</button>
          </div>
        </main>
      </body>
    </html>
  );
}
