/**
 * Builds a Next.js Metadata object per tenant + page, so every route gets
 * correct <title>, description, canonical, and Open Graph/Twitter tags
 * without duplicating boilerplate in every page.js.
 */

export function buildMetadata({ theme, title, description, path = "/", ogImage }) {
  const siteName = theme.tenantName;
  const finalTitle = title ? `${title} | ${siteName}` : theme.seo.defaultTitle;
  const finalDescription = description || theme.seo.defaultDescription;
  const url = `https://${theme.domain}${path}`;

  return {
    title: finalTitle,
    description: finalDescription,
    alternates: { canonical: url },
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url,
      siteName,
      images: ogImage ? [ogImage] : undefined,
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription
    },
    icons: { icon: theme.faviconUrl }
  };
}

/** JSON-LD for an insurance product detail page (FR-7.2). */
export function buildProductJsonLd({ theme, product }) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.category,
    brand: { "@type": "Organization", name: theme.tenantName },
    offers: {
      "@type": "Offer",
      price: product.base_premium,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock"
    }
  };
}
