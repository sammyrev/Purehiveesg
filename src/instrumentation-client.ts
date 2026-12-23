import * as Sentry from "@sentry/nextjs";

/** WHAT: starts Sentry in the browser. Errors only: no performance tracing, no session replay, no personal data. */
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || "",
  enabled: process.env.NODE_ENV === "production" && Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
  tracesSampleRate: 0,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
