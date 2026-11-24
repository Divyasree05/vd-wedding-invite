import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite ships a WASM runtime that must not be bundled by Turbopack/Webpack —
  // keep it external so it loads correctly from node_modules. Only the local
  // dev / e2e fallback in db/client.ts touches it; production uses postgres-js.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Hide the dev-mode overlay button (bottom-left "N"); it never ships anyway.
  devIndicators: false,
  // `next dev` blocks cross-origin requests to its own JS/RSC assets by
  // default (a security fix). Opening the dev server from a phone on the
  // LAN (e.g. http://192.168.1.225:3000) is exactly that: the HTML loads,
  // but every /_next/* chunk comes back 403 and React never hydrates —
  // the page is stuck showing whatever renders before JS runs (here, the
  // full-screen teal cover behind the intro curtain), which reads as a
  // blank green screen. Allowlist the home-network subnet so phones on the
  // same Wi-Fi can load the dev server. Restart `next dev` after editing
  // this file. Not used in production (`next build`/`next start`).
  allowedDevOrigins: ["192.168.1.225", "192.168.1.*"],
};

export default nextConfig;
