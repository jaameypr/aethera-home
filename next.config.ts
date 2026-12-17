import type { NextConfig } from "next";
import { BODY_MAX } from "./lib/contact/rules";
import { SITE_URL } from "./lib/site";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // The contact form is the only thing that posts here; its fields are short.
      bodySizeLimit: BODY_MAX,
      // The site may stand behind a proxy that hands requests on under another host name.
      allowedOrigins: [new URL(SITE_URL).host],
    },
  },
};

export default nextConfig;
