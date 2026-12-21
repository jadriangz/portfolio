import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { checkSiteUrl } from "./src/config/site";

// VERCEL_ENV only exists in Vercel: local builds and the CI work without a domain.
checkSiteUrl(process.env.VERCEL_ENV);

// `cacheComponents` (on by default in the create-next-app template) is left out on purpose:
// it enables Partial Prerendering, and every route here must be fully static.
const nextConfig: NextConfig = {
  experimental: {
    // With `[locale]` as the root segment, notFound() serves an empty HTML (ADR-2).
    globalNotFound: true,
  },
  // Only the build reads content/: without this, the deployed functions would carry every
  // entry, including those left out by their `estado`.
  outputFileTracingExcludes: { "/**": ["./content/**"] },
  async redirects() {
    return [{ source: "/", destination: "/es", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
