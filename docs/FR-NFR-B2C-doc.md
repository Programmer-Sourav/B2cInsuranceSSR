# Brisk — Whitelabel B2C Insurance Platform
### Functional & Non-Functional Requirements + Architecture Blueprint

---

## 1. Product Summary

Brisk is a **whitelabel template** that lets any insurance company spin up a fully
branded B2C web app (and later, a React Native app) by swapping a **theme config
+ environment variables** — no code fork required. One codebase, many tenants.

Core user journeys: **Login → Browse Insurance → Buy Insurance → Pay → View/File
Claims**.

---

## 2. Functional Requirements (FR)

### FR-1 Authentication & Account
| ID | Requirement |
|---|---|
| FR-1.1 | User can register with email/phone + password (or OTP). |
| FR-1.2 | User can log in; server issues a JWT access token + refresh token as **httpOnly, Secure, SameSite=Strict cookies** (never exposed to JS). |
| FR-1.3 | Session auto-refreshes silently via a `/api/auth/refresh` route before access-token expiry. |
| FR-1.4 | User can log out, which clears cookies server-side and revokes the refresh token. |
| FR-1.5 | Password reset via emailed time-boxed token. |
| FR-1.6 | Route-level protection: unauthenticated users hitting `/checkout`, `/claims`, `/account` are redirected to `/login?next=...`. |

### FR-2 Browse Insurance
| ID | Requirement |
|---|---|
| FR-2.1 | User can browse insurance products by category (Health, Motor, Life, Travel, Home). |
| FR-2.2 | User can filter/sort (premium range, coverage amount, tenure, rating). |
| FR-2.3 | Product listing is **server-rendered (RSC)** for first paint + SEO; interactive filters hydrate as client islands. |
| FR-2.4 | Product detail page shows plan tiers, coverage inclusions/exclusions, premium calculator. |
| FR-2.5 | Premium calculator recomputes on input change without a full page reload (client component + custom hook). |

### FR-3 Buy Insurance (Quote → Checkout)
| ID | Requirement |
|---|---|
| FR-3.1 | User selects a plan, fills proposer/nominee/KYC details across a multi-step form. |
| FR-3.2 | Form state persists across steps (Redux) and survives refresh (rehydrated from server-issued draft ID, not localStorage of PII). |
| FR-3.3 | Document uploads (KYC, prior policy PDFs) go directly to **S3 via pre-signed URLs**; app server never proxies file bytes. |
| FR-3.4 | Quote is priced server-side (source of truth); client-side number is advisory only. |
| FR-3.5 | User reviews a summary before payment. |

### FR-4 Payment
| ID | Requirement |
|---|---|
| FR-4.1 | Payment integrates with a pluggable gateway adapter (Razorpay/Stripe/PayU — swappable per tenant via config). |
| FR-4.2 | Card/UPI details never touch Brisk's own servers — handled by gateway's hosted fields/SDK (PCI-DSS scope reduction). |
| FR-4.3 | On success, server creates the **Policy** record (RDBMS) and enqueues policy-document generation (PDF → S3). |
| FR-4.4 | On failure, user can retry without re-entering proposal data. |
| FR-4.5 | Payment confirmation triggers email/SMS with policy number + S3-hosted document link. |

### FR-5 Claims
| ID | Requirement |
|---|---|
| FR-5.1 | User can view all active/expired policies. |
| FR-5.2 | User can file a claim: incident details, supporting documents (S3 upload), amount claimed. |
| FR-5.3 | User can track claim status (Submitted → Under Review → Approved/Rejected → Settled). |
| FR-5.4 | User receives notification on every status transition. |

### FR-6 Whitelabel / Tenant Configuration
| ID | Requirement |
|---|---|
| FR-6.1 | Each tenant is defined by a `theme.json` (colors, logo, fonts, favicon, copy strings) resolved at build or request time via domain/subdomain. |
| FR-6.2 | Feature flags per tenant (e.g., enable/disable Travel insurance line). |
| FR-6.3 | New tenant onboarding = add theme file + env vars + DB seed row — zero code change to core app. |

### FR-7 SEO
| ID | Requirement |
|---|---|
| FR-7.1 | Every route exports dynamic `<title>`, meta description, canonical URL, and Open Graph/Twitter tags via the Next.js Metadata API. |
| FR-7.2 | Product & article pages emit **JSON-LD structured data** (`Product`, `InsuranceAgency`, `FAQPage`, `BreadcrumbList`). |
| FR-7.3 | Semantic HTML throughout (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`, `<footer>`) — no generic `<div>` soup for landmark content. |
| FR-7.4 | `sitemap.xml` and `robots.txt` generated per tenant domain. |
| FR-7.5 | Images use `next/image` with descriptive `alt` text; LCP image is priority-loaded. |

---

## 3. Non-Functional Requirements (NFR)

### NFR-1 Performance (MDN Web Performance-aligned)
- **Core Web Vitals targets:** LCP < 2.5s, INP < 200ms, CLS < 0.1 (mobile, 4G).
- Use **React Server Components** by default; opt into `"use client"` only for
  interactive leaves (forms, calculators, carousels) — minimizes JS shipped
  (aligned with MDN guidance on reducing main-thread work & JS payload).
- Code-split by route (automatic in Next.js App Router); avoid barrel-file
  imports that defeat tree-shaking.
- Use `<link rel="preconnect">`/`dns-prefetch` for payment gateway & CDN origins.
- Cache static/product data at the edge (`revalidate`/ISR) rather than
  re-fetching per request.
- Compress and serve images via S3 + CDN (CloudFront) in modern formats
  (AVIF/WebP) with responsive `srcset`.
- Defer non-critical third-party scripts (analytics, chat widgets) via
  `next/script strategy="lazyOnload"`.

### NFR-2 Security
- **JWT access token (short-lived, ~15 min) + refresh token (rotating)**,
  both set as `httpOnly; Secure; SameSite=Strict` cookies — never stored in
  localStorage/sessionStorage (mitigates XSS token theft).
- CSRF defense: double-submit cookie or `SameSite=Strict` + custom header
  check on state-changing requests.
- All write endpoints validate input server-side (never trust client price/
  eligibility calculations).
- S3 access via **short-lived pre-signed URLs**, bucket is private, no public
  ACLs; server-side encryption (SSE-S3/SSE-KMS) at rest.
- RDBMS: parameterized queries only (no string-built SQL), least-privilege
  DB roles per service.
- Secrets in environment/secret manager, never in the repo or theme config.
- Rate limiting + account lockout on auth endpoints.

### NFR-3 Scalability & Multi-tenancy
- Stateless app servers (session lives in JWT/cookie, not server memory) →
  horizontally scalable behind a load balancer.
- Tenant resolution by hostname at the edge/middleware layer; DB rows carry
  a `tenant_id` (shared schema, row-level isolation) for cost-efficient
  multi-tenancy, with the option to shard per large tenant later.
- S3 keys namespaced by `tenant_id/` prefix.

### NFR-4 Availability & Reliability
- Target 99.9% uptime for customer-facing purchase flow.
- Payment and policy-issuance are idempotent (idempotency key per checkout
  attempt) to survive retries/network blips.
- Graceful degradation: if pricing microservice is slow, show cached
  indicative premium with a "confirming final price" state rather than
  blocking the whole page.

### NFR-5 Accessibility
- WCAG 2.1 AA: semantic landmarks, keyboard-navigable forms, visible focus
  states, sufficient color contrast (enforced per-theme, not just default
  theme), `aria-live` regions for async form/payment status.

### NFR-6 Maintainability (why the architecture looks the way it does)
- **Atomic Design** (atoms → molecules → organisms → templates → pages) keeps
  UI composable and themeable.
- **SRP per component**: a component either renders UI, or wires data — not
  both (data-fetching lives in hooks, not JSX).
- **SOLID** applied to hooks/services (e.g., `PaymentGatewayAdapter` interface
  so swapping Razorpay → Stripe doesn't touch UI code — Open/Closed).
- **Reads/writes physically separated** (`lib/api/reads/*`, `lib/api/writes/*`)
  so caching, retries, and revalidation policy can differ per concern.
- Children-as-props / composition over configuration for template components,
  so a new tenant can reorder/replace sections without editing internals.

### NFR-7 Observability
- Structured logs with `tenant_id` + `request_id` correlation.
- Client-side Web Vitals reported to analytics endpoint (`reportWebVitals`).

---

## 4. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React 18 + Next.js (App Router) | RSC support, file-based routing, built-in Metadata/Image/Script optimization |
| State | Redux Toolkit (client-only interactive state: cart/draft, auth UI state) | predictable, devtools, easy to reason about across a large form flow |
| Server data | RSC `fetch` + route handlers | server is the source of truth, less client JS |
| Styling/Theming | CSS variables per tenant (`theme.json` → `:root` vars) | swap look without rebuilding components |
| Backend API | Next.js Route Handlers (or a separate Node/Express service) | JWT issuance, payment webhook handling |
| DB | RDBMS (PostgreSQL) | relational integrity for policies/claims/payments |
| File storage | AWS S3 (pre-signed URLs) | KYC docs, policy PDFs, tenant assets |
| Auth | JWT + httpOnly secure cookies | XSS-resistant session |
| Payments | Adapter pattern over gateway SDK | swappable per tenant |

---

## 5. Suggested RDBMS Schema (core tables)

```
tenants(id, name, domain, theme_key, created_at)
users(id, tenant_id, email, phone, password_hash, created_at)
insurance_products(id, tenant_id, category, name, base_premium, coverage_json)
plans(id, product_id, tier_name, premium, coverage_amount)
policies(id, user_id, plan_id, status, policy_number, document_s3_key, purchased_at)
payments(id, policy_id, gateway, gateway_ref, amount, status, idempotency_key)
claims(id, policy_id, status, incident_desc, amount_claimed, document_s3_keys[], created_at)
claim_status_history(id, claim_id, status, note, changed_at)
```

---

## 6. Whitelabel Replication Checklist (per new tenant)

1. Add `config/themes/<tenant>.theme.json` (colors, logo, fonts, copy).
2. Add domain → tenant mapping in `middleware.js`.
3. Seed `tenants` + `insurance_products` rows for that tenant.
4. Configure payment gateway keys as tenant-scoped env vars.
5. Deploy — **no component code changes required**.
