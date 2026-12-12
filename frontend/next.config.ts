import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const backendOrigin = (process.env.BACKEND_API_ORIGIN ?? "http://localhost:4000").replace(/\/+$/, "");
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [{
      source: "/api/:path*",
      destination: `${backendOrigin}/api/:path*`,
    }];
  },
};

export default withNextIntl(nextConfig);
