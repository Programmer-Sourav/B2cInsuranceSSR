import { headers } from "next/headers";
import Link from "next/link";
import { loadTheme } from "@/lib/theme/loadTheme";
import { buildMetadata } from "@/lib/seo/metadata";
import PageTemplate from "@/components/templates/PageTemplate";

/** Home page: fully server-rendered (RSC), no client JS shipped for this route. */
export async function generateMetadata() {
  const theme = loadTheme(headers().get("x-tenant-theme") || "default");
  return buildMetadata({ theme, title: "Home", path: "/" });
}

export default function HomePage() {
  const theme = loadTheme(headers().get("x-tenant-theme") || "default");

  return (
    <PageTemplate>
      <section aria-labelledby="hero-heading">
        <h1 id="hero-heading">{theme.copy.tagline}</h1>
        <p>Compare and buy insurance online in minutes.</p>
        <Link href="/insurance" className="brisk-btn brisk-btn--primary">
          {theme.copy.ctaBuy}
        </Link>
      </section>
    </PageTemplate>
  );
}
