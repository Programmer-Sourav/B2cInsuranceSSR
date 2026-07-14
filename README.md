# Brisk Whitelabel B2C Insurance Platform (React / Next.js)

A themeable, multi-tenant e-commerce-style app for buying and managing
insurance online. Built to be **cloned per tenant with config changes only**.

See `docs/FR-NFR-Brisk-Whitelabel.md` for the full requirements + architecture
rationale.

## Key ideas in this codebase

- **React Server Components by default** — pages under `src/app` are server
  components unless marked `"use client"`. Data-heavy, non-interactive UI
  (product listings, detail pages) stays server-rendered for performance + SEO.
- **Redux Toolkit** only holds client-side interactive state (multi-step
  checkout draft, auth UI flags, cart). Server data is fetched directly in
  RSCs — we don't duplicate server state into Redux.
- **Reads vs writes are separate files**: `src/lib/api/reads/*` (GET-style,
  cacheable) vs `src/lib/api/writes/*` (POST/PUT/DELETE, mutating).
- **Custom hooks** wrap all client-side data access
  (`useAuth`, `useInsuranceList`, `usePolicyPurchase`, `useClaims`, `useTheme`)
  so components stay presentation-only (SRP).
- **Atomic design**: `components/atoms → molecules → organisms → templates`.
- **Composition over configuration**: templates accept `children` / named
  slot props so a new tenant can rearrange sections without touching
  component internals.
- **Whitelabel theming**: `config/themes/*.theme.json` → resolved by
  hostname in `middleware.js` → injected as CSS variables in the root layout.
  Swapping a tenant is "add a theme file", not "fork the repo".
- **Security**: JWT access + refresh tokens issued as `httpOnly, Secure,
  SameSite=Strict` cookies from `src/app/api/auth/*` route handlers. Client
  JS never sees the token.

## Adding a new tenant (whitelabel clone)

1. Copy `config/themes/default.theme.json` → `config/themes/<tenant>.theme.json`.
2. Update colors/logo/copy.
3. Map the tenant's domain to that theme key in `middleware.js`.
4. Seed the tenant's row + products in the DB (see `docs/` schema).
5. Set tenant-scoped payment gateway env vars.

No component code changes required for a new tenant.

## Local dev

```bash
npm install
npm run dev
```
