import type { NextConfig } from "next";

// TuPanel images (e.g. /sites/default/files/styles/api_json/...?itok=...) are
// served from the same host as the API. Derived from API_SITE_ENDPOINT so each
// environment (ddev, production) allows its own host only.
const cmsUrl = process.env.API_SITE_ENDPOINT ? new URL(process.env.API_SITE_ENDPOINT) : null;
// ddev hosts resolve to 127.0.0.1; Next refuses to optimize local IPs unless allowed.
const cmsIsLocal = cmsUrl?.hostname.endsWith(".ddev.site") ?? false;

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: cmsUrl
      ? [
          {
            protocol: cmsUrl.protocol.replace(":", "") as "http" | "https",
            hostname: cmsUrl.hostname,
            pathname: "/sites/default/files/**",
            // `search` omitted on purpose: Drupal image styles need their ?itok= token.
          },
        ]
      : [],
    dangerouslyAllowLocalIP: cmsIsLocal,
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

export default nextConfig;
