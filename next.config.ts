import type { NextConfig } from "next";
import { execSync } from "node:child_process";

// Versione mostrata in Gestione: il commit pubblicato e la sua data. In Docker li passa GitHub Actions (lì .git non c'è).
const git = (args: string) => { try { return execSync(`git ${args}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return ""; } };
const BUILD_SHA = (process.env.BUILD_SHA || process.env.VERCEL_GIT_COMMIT_SHA || git("rev-parse HEAD")).slice(0, 7);
const BUILD_DATE = process.env.BUILD_DATE || git("log -1 --format=%cI");

const config: NextConfig = {
  poweredByHeader: false,
  env: { BUILD_SHA, BUILD_DATE },
  // il PDF dell'attestato legge il logo dal disco: va incluso nel pacchetto del server
  outputFileTracingIncludes: { "/percorso/attestato/pdf": ["./public/logo.png"] },
  // Solo nella build Docker: server autonomo in .next/standalone
  output: process.env.DOCKER_BUILD ? "standalone" : undefined,
  // Le pagine già visitate restano in cache sul client per qualche secondo: avanti/indietro e riaperture sono immediati
  experimental: { staleTimes: { dynamic: 30, static: 180 } },
  async headers() {
    return [
      { source: "/:path*", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
      ] },
      // L'area di gestione non deve mai finire nei motori di ricerca
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] },
    ];
  },
};
export default config;
