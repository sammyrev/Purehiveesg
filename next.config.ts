import type { NextConfig } from "next";

const legacyAdminRoutes = [
  "dashboard",
  "onboarding",
  "sites",
  "reports",
  "contracts",
  "issues",
  "team",
  "audit-history",
];

const nextConfig: NextConfig = {
  async redirects() {
    return legacyAdminRoutes.map((route) => ({
      source: `/${route}/:path*`,
      destination: `/admin/${route}/:path*`,
      permanent: false,
    }));
  },
};

export default nextConfig;
