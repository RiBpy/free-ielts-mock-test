/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Writing and Speaking used to be tests. Not permanent, so browsers do not remember it for ever.
  async redirects() {
    return ["writing", "speaking"].map((module) => ({ source: `/test/${module}/:path*`, destination: `/${module}`, permanent: false }));
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "microphone=(), camera=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
