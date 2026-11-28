/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        // randomuser.me — used for realistic mock profile photos in seed data
        protocol: "https",
        hostname: "randomuser.me",
        pathname: "/api/portraits/**",
      },
      {
        // ui-avatars.com — fallback when randomuser.me image fails to load
        protocol: "https",
        hostname: "ui-avatars.com",
        pathname: "/api/**",
      },
    ],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // node:sqlite is a Node.js 22 built-in — it must never be bundled for
      // the browser. These fallbacks tell webpack to silently ignore it on
      // the client bundle, preventing "Module not found" build errors.
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }
    return config;
  },
};

export default nextConfig;
