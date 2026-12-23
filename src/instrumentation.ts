import * as Sentry from "@sentry/nextjs";

/** WHAT: loads the Sentry setup that matches where the server code is running. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") await import("./sentry.server.config");
  if (process.env.NEXT_RUNTIME === "edge") await import("./sentry.edge.config");
}

/** WHAT: reports errors thrown while the server renders a page or handles a request. */
export const onRequestError = Sentry.captureRequestError;
