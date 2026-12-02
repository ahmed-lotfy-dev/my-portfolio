import { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import withPWAInit from "@ducanh2912/next-pwa";

const cspDirectives = {
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "'unsafe-eval'",
    "'unsafe-inline'",
    "*.googletagmanager.com",
    "*.posthog.com",
    "https://eu.i.posthog.com",
    "https://static.cloudflareinsights.com",
    "*.cloudflareinsights.com",
    "blob:",
  ],
  "script-src-elem": [
    "'self'",
    "'unsafe-inline'",
    "*.googletagmanager.com",
    "*.posthog.com",
    "https://eu.i.posthog.com",
    "https://static.cloudflareinsights.com",
    "*.cloudflareinsights.com",
    "blob:",
  ],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "https:", "blob:"],
  // default-src is 'self' only; without media-src, <video src="https://..."> is blocked.
  "media-src": ["'self'", "https:", "blob:"],
  "font-src": ["'self'", "data:"],
  "connect-src": [
    "'self'",
    "*.posthog.com",
    "https://us.i.posthog.com",
    "https://us-assets.i.posthog.com",
    "https://eu.i.posthog.com",
    "https://eu-assets.i.posthog.com",
    "https://static.cloudflareinsights.com",
    "*.cloudflareinsights.com",
  ],
  // Project embeds are admin-controlled; allow HTTPS players (YouTube, Vimeo, Drive previews, etc.).
  "frame-src": ["'self'", "https:"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
  "block-all-mixed-content": [],
  "upgrade-insecure-requests": [],
};

const cspString = Object.entries(cspDirectives)
  .map(([key, values]) => `${key} ${values.join(" ")};`)
  .join(" ")
  .replace(/\s+/g, " ");

const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Content-Security-Policy", value: cspString },
];

const nextConfig: NextConfig = {
  output: "standalone",
  compress: true,
  allowedDevOrigins: ["web.alotfy.site"],
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "react-icons",
      "@radix-ui/react-accordion",
      "@radix-ui/react-avatar",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-popover",
      "@radix-ui/react-select",
      "@radix-ui/react-tabs",
      "@radix-ui/react-tooltip",
    ],
  },
  reactCompiler: false,
  webpack: (config, { isServer }) => {
    // Disable sourcemaps to avoid @jridgewell/sourcemap-codec issue with Turbopack
    config.devtool = false;
    // Disable Turbopack and use webpack instead
    config.plugins = config.plugins.filter(
      (plugin: any) => plugin.constructor.name !== "TurbopackPlugin"
    );
    return config;
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      { protocol: "https", hostname: "images.alotfy.site", port: "", pathname: "/**" },
      { protocol: "https", hostname: "pub-49b2468145c64b14a4a172c257cf46b8.r2.dev", port: "", pathname: "/**" },
      { protocol: "https", hostname: "lh3.googleusercontent.com", port: "", pathname: "/a/**" },
      { protocol: "https", hostname: "avatars.githubusercontent.com", port: "" },
      { protocol: "https", hostname: "placehold.co", port: "" },
    ],
  },
  skipTrailingSlashRedirect: true,

  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
      { source: "/ingest/decide", destination: "https://eu.i.posthog.com/decide" },
      { source: "/:locale/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/:locale/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
      { source: "/:locale/ingest/decide", destination: "https://eu.i.posthog.com/decide" },
      { source: "/:locale/_next/static/:path*", destination: "/_next/static/:path*" },
      { source: "/:locale/_next/image", destination: "/_next/image" },
      { source: "/:locale/images/:path*", destination: "/images/:path*" },
      { source: "/:locale/icons/:path*", destination: "/icons/:path*" },
      { source: "/:locale/cv/:path*", destination: "/cv/:path*" },
      { source: "/:locale/favicon.ico", destination: "/favicon.ico" },
      { source: "/:locale/Ahmed-Lotfy-CV.pdf", destination: "/Ahmed-Lotfy-CV.pdf" },
      { source: "/Ahmed-Lotfy-CV.pdf", destination: "/Ahmed-Lotfy-CV.pdf" },
      { source: "/egx-app.apk", destination: "/egx-app.apk" },
      { source: "/self-tracker-app.apk", destination: "/self-tracker-app.apk" },
      { source: "/:locale/site.webmanifest", destination: "/site.webmanifest" },
      { source: "/:locale/og-image.png", destination: "/og-image.png" },
      { source: "/:locale/heroImg.svg", destination: "/heroImg.svg" },
      { source: "/:locale/robots.txt", destination: "/robots.txt" },
      { source: "/:locale/sitemap.xml", destination: "/sitemap.xml" },
      { source: "/:locale/feed.xml", destination: "/feed.xml" },
      { source: "/:locale/ai-sitemap.json", destination: "/ai-sitemap.json" },
      { source: "/:locale/opensearch.xml", destination: "/opensearch.xml" },
      { source: "/:locale/llms.txt", destination: "/llms.txt" },
      { source: "/:locale/BingSiteAuth.xml", destination: "/BingSiteAuth.xml" },
    ];
  },

  async redirects() {
    return [
      // Redirect old project slugs to projects list
      { source: "/:locale/projects/hi-x", destination: "/:locale/projects", permanent: true },
      { source: "/:locale/projects/dev-challenges", destination: "/:locale/projects", permanent: true },
      // Redirect old domain if needed
      { source: "/:locale/projects/hix", destination: "/:locale/projects", permanent: true },
    ];
  },

  async headers() {
    const cacheHeaders = { key: "Cache-Control", value: "public, max-age=31536000, immutable" };
    const isDevelopment = process.env.NODE_ENV === "development";
    return [
      // Only apply custom cache headers in production
      ...(!isDevelopment ? [{ source: "/_next/static/:path*", headers: [cacheHeaders] }] : []),
      // Cloudflare Email Address Protection decoder script is injected automatically.
      // Cache it aggressively to avoid repeated revalidation and to improve Lighthouse caching audits.
      { source: "/cloudflare-static/email-decode.min.js", headers: [cacheHeaders] },
      { source: "/images/:path*", headers: [cacheHeaders] },
      { source: "/favicon.ico", headers: [cacheHeaders] },
      { source: "/fonts/:path*", headers: [cacheHeaders] },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "private, no-store, no-cache, must-revalidate" }] },
      { source: "/dashboard/:path*", headers: [{ key: "Cache-Control", value: "private, no-store, no-cache, must-revalidate" }] },
      { source: "/:locale/dashboard/:path*", headers: [{ key: "Cache-Control", value: "private, no-store, no-cache, must-revalidate" }] },
      { source: "/:path*", headers: securityHeaders },
    ];
  },
};

const withPWA = withPWAInit({
  dest: "public",
  disable: true, // Always disable in development to prevent caching issues
  cacheOnFrontEndNav: false,
  aggressiveFrontEndNavCaching: false,
  reloadOnOnline: true,
  workboxOptions: {
    disableDevLogs: true,
    skipWaiting: true,
    clientsClaim: true,
  },
});

const withNextIntl = createNextIntlPlugin();

export default withPWA(withNextIntl(nextConfig));

// Force Turbopack to hard restart
