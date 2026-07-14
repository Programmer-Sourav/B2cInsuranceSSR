/** @type {import('next').NextConfig} */
const nextConfig = {
  // React Server Components are on by default with the App Router.
  images: {
    // Whitelabel tenants may serve product/marketing images from their own
    // S3/CloudFront origins, so we allow-list per environment rather than
    // hardcoding one domain.
    remotePatterns: [
      { protocol: "https", hostname: "*.cloudfront.net" },
      { protocol: "https", hostname: "*.s3.amazonaws.com" }
    ]
  },
  experimental: {
    optimizePackageImports: ["@reduxjs/toolkit"]
  }
};

module.exports = nextConfig;
