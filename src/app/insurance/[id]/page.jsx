import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { loadTheme } from "@/lib/theme/loadTheme";
import { buildMetadata, buildProductJsonLd } from "@/lib/seo/metadata";
import { getInsuranceProductById } from "@/lib/api/reads/insurance.reads";
import PageTemplate from "@/components/templates/PageTemplate";
import PremiumCalculator from "@/components/organisms/PremiumCalculator";
import Button from "@/components/atoms/Button";
import Link from "next/link";

export async function generateMetadata({ params }) {
  const theme = loadTheme(headers().get("x-tenant-theme") || "default");
  const product = await getInsuranceProductById({ tenantId: theme.themeKey, productId: params.id });
  if (!product) return buildMetadata({ theme, path: `/insurance/${params.id}` });
  return buildMetadata({
    theme,
    title: product.name,
    description: `${product.name} — ${product.category} insurance plans and pricing.`,
    path: `/insurance/${params.id}`
  });
}

export default async function InsuranceDetailPage({ params }) {
  const theme = loadTheme(headers().get("x-tenant-theme") || "default");
  const product = await getInsuranceProductById({ tenantId: theme.themeKey, productId: params.id });
  if (!product) notFound();

  const jsonLd = buildProductJsonLd({ theme, product });

  return (
    <PageTemplate sidebar={<PremiumCalculator basePremium={product.base_premium} />}>
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article aria-labelledby="product-heading">
        <h1 id="product-heading">{product.name}</h1>
        <p>{product.category}</p>

        <section aria-labelledby="plans-heading">
          <h2 id="plans-heading">Available plans</h2>
          <ul>
            {(product.plans || []).map((plan) => (
              <li key={plan.id}>
                {plan.tier_name} &mdash; &#8377;{plan.premium}
                <Link href={`/checkout?planId=${plan.id}`}>
                  <Button variant="primary">{theme.copy.ctaBuy}</Button>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </PageTemplate>
  );
}
