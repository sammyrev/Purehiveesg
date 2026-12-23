import * as Sentry from "@sentry/nextjs";
import type { FormEvent } from "react";

/**
 * WHAT: runs work the screen does not wait for (a refresh, a prefetch) and reports a failure to Sentry
 * instead of leaving an unhandled rejection. Thunks and API calls here already show their own errors to the person.
 */
export const run_in_background = (work: PromiseLike<unknown>): void => {
  Promise.resolve(work).catch((error: unknown) => {
    Sentry.captureException(error);
  });
};

/** WHAT: turns an async form handler into a plain submit handler, so a rejected promise is reported rather than lost. */
export const on_submit =
  <T extends HTMLElement = HTMLFormElement>(handler: (event: FormEvent<T>) => unknown) =>
  (event: FormEvent<T>): void => {
    run_in_background(Promise.resolve(handler(event)));
  };
