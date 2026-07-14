import { headers } from "next/headers";
import { loadTheme } from "@/lib/theme/loadTheme";
import { buildMetadata } from "@/lib/seo/metadata";
import { listInsuranceProducts } from "@/lib/api/reads/insurance.reads";
import PageTemplate from "@/components/templates/PageTemplate";
import InsuranceList from "@/components/organisms/InsuranceList";

export async function generateMetadata() {
  const theme = loadTheme(headers().get("x-tenant-theme") || "default");
  return buildMetadata({
    theme,
    title: "Browse Insurance Plans",
    description: "Compare health, motor, life and travel insurance plans.",
    path: "/insurance"
  });
}

/**
 * Server component: fetches the initial product list on the server (FR-2.3)
 * for fast first paint + crawlability, then hands it to the client organism
 * as a prop for interactive filtering. This is the RSC + client-island
 * pattern used throughout the app.
 */
export default async function InsurancePage() {
  const theme = loadTheme(headers().get("x-tenant-theme") || "default");
  const products = await listInsuranceProducts({ tenantId: theme.themeKey });

  return (
    <PageTemplate>
      <h1>Browse insurance plans</h1>
      <InsuranceList initialProducts={products} />
    </PageTemplate>
  );
}
