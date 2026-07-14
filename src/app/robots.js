import { headers } from "next/headers";
import { loadTheme } from "@/lib/theme/loadTheme";

/** Per-tenant robots.txt (FR-7.4) — Next.js file convention, auto-served at /robots.txt. */
export default function robots() {
  const theme = loadTheme(headers().get("x-tenant-theme") || "default");
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/checkout", "/claims", "/api/"] },
    sitemap: `https://${theme.domain}/sitemap.xml`
  };
}
