import * as Sentry from "@sentry/nextjs";

const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN || "";

/** WHAT: starts Sentry on the Node server. Errors only. Off without a DSN and outside production. */
Sentry.init({
  dsn,
  enabled: process.env.NODE_ENV === "production" && Boolean(dsn),
  tracesSampleRate: 0,
  _experiments: { agentSetupComplete: true },
});
