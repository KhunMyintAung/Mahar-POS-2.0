import type { NextConfig } from "next";
import path from "node:path";

const appHost = (() => {
  try {
    return process.env.APP_URL ? new URL(process.env.APP_URL).hostname : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["@electric-sql/pglite"],
  allowedDevOrigins: [
    "*.run.app",
    "*.europe-west3.run.app",
    "localhost",
    "127.0.0.1",
    ...(appHost ? [appHost] : []),
  ],
  experimental: {
    cpus: 1,
    memoryBasedWorkersCount: true,
  },
  // A 1 GB VPS runs out of memory in the build's type-check step. Types are checked with
  // `tsc` before deploying, so a server build may set NEXT_SKIP_TYPECHECK=1 to skip it there.
  typescript: {
    ignoreBuildErrors: process.env.NEXT_SKIP_TYPECHECK === "1",
  },
  outputFileTracingRoot: path.resolve(process.cwd()),
  turbopack: {
    root: path.resolve(process.cwd()),
  },
  headers: async () => [
    {
      source: "/sw.js",
      headers: [
        { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        { key: "Service-Worker-Allowed", value: "/" },
      ],
    },
    {
      source: "/manifest.webmanifest",
      headers: [
        { key: "Cache-Control", value: "no-cache, must-revalidate" },
      ],
    },
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        // React dev mode needs eval(); send the strict CSP only in production
        ...(process.env.NODE_ENV === "production"
          ? [{
              key: "Content-Security-Policy",
              value:
                // Google's sign-in button loads its script, style and frame from accounts.google.com/gsi.
                // 'wasm-unsafe-eval' lets the device engine (This device only shops) compile its
                // database (WebAssembly); it allows no JavaScript eval.
                "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://accounts.google.com/gsi/client; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style; img-src 'self' data:; font-src 'self' data:; connect-src 'self' https://accounts.google.com/gsi/; frame-src https://www.openstreetmap.org https://accounts.google.com/gsi/",
            }]
          : []),
      ],
    },
  ],
};

export default nextConfig;
