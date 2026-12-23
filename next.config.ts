import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const legacyAdminRoutes = ["dashboard", "onboarding", "sites", "reports", "contracts", "issues", "team", "audit-history"];

const nextConfig: NextConfig = {
  // Workspaces are served on their own subdomains (acme.localhost:3000 in development), which Next treats as other origins.
  allowedDevOrigins: ["*.localhost"],
  async redirects() {
    return [
      ...legacyAdminRoutes.map((route) => ({
        source: `/${route}/:path*`,
        destination: `/admin/${route}/:path*`,
        permanent: false,
      })),
      // One login for every role: the old supervisor and operative sign-in links lead to it.
      { source: "/supervisor/login", destination: "/login", permanent: false },
      { source: "/operative/login", destination: "/login", permanent: false },
      { source: "/operator/login", destination: "/login", permanent: false },
      // Old operative links (including invite emails already sent) keep working.
      { source: "/operator", destination: "/operative", permanent: false },
      { source: "/operator/:path*", destination: "/operative/:path*", permanent: false },
    ];
  },
};

// Source maps are only uploaded when SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT are set at build time.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  telemetry: false,
});
