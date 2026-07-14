import { headers } from "next/headers";
import { loadTheme } from "@/lib/theme/loadTheme";
import { listInsuranceProducts } from "@/lib/api/reads/insurance.reads";

/** Per-tenant sitemap.xml (FR-7.4) — Next.js file convention, auto-served at /sitemap.xml. */
export default async function sitemap() {
  const theme = loadTheme(headers().get("x-tenant-theme") || "default");
  const products = await listInsuranceProducts({ tenantId: theme.themeKey });

  const staticRoutes = ["", "/insurance", "/login"].map((path) => ({
    url: `https://${theme.domain}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7
  }));

  const productRoutes = products.map((p) => ({
    url: `https://${theme.domain}/insurance/${p.id}`,
    changeFrequency: "weekly",
    priority: 0.8
  }));

  return [...staticRoutes, ...productRoutes];
}
