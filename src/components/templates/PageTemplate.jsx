"use client";

import { useTheme } from "@/hooks/useTheme";

/**
 * Template: defines the page SKELETON (header/nav/main/footer landmarks —
 * semantic HTML, FR-7.3) and accepts named slots as props + a `children`
 * default slot. A new tenant can rearrange sections by passing different
 * children — no edits inside this file.
 */
export default function PageTemplate({ headerExtra, sidebar, children, footerExtra }) {
  const theme = useTheme();

  return (
    <>
      <header className="brisk-header">
        <nav aria-label="Main navigation">
          <a href="/" className="brisk-logo">
            <img src={theme.logoUrl} alt={`${theme.tenantName} logo`} />
          </a>
          <ul>
            <li>
              <a href="/insurance">Browse</a>
            </li>
            <li>
              <a href="/claims">My Claims</a>
            </li>
            <li>
              <a href="/login">Login</a>
            </li>
          </ul>
        </nav>
        {headerExtra}
      </header>

      <div className="brisk-layout">
        <main className="brisk-main">{children}</main>
        {sidebar && <aside className="brisk-sidebar">{sidebar}</aside>}
      </div>

      <footer className="brisk-footer">
        <p>
          &copy; {new Date().getFullYear()} {theme.tenantName}. {theme.copy.tagline}
        </p>
        {footerExtra}
      </footer>
    </>
  );
}
