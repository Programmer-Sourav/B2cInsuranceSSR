import { headers } from "next/headers";
import StoreProvider from "@/store/StoreProvider";
import { ThemeContext } from "@/hooks/useTheme";
import { loadTheme, themeToCssVariables } from "@/lib/theme/loadTheme";
import { buildMetadata } from "@/lib/seo/metadata";
import "@/styles/theme.css";

/**
 * Root layout is a SERVER component. It:
 *  1. Reads the tenant theme key set by middleware.js (per-request host).
 *  2. Injects the tenant's colors as CSS variables (whitelabel theming).
 *  3. Provides the resolved theme via context to client components.
 *  4. Wraps children in the Redux StoreProvider (client boundary starts
 *     there, not here — keeps this shell itself server-rendered).
 */
export async function generateMetadata() {
  const themeKey = headers().get("x-tenant-theme") || "default";
  const theme = loadTheme(themeKey);
  return buildMetadata({ theme, path: "/" });
}

export default function RootLayout({ children }) {
  const themeKey = headers().get("x-tenant-theme") || "default";
  const theme = loadTheme(themeKey);
  const cssVars = themeToCssVariables(theme);

  return (
    <html lang="en" style={{ cssText: cssVars }}>
      <body>
        <ThemeContext.Provider value={theme}>
          <StoreProvider>{children}</StoreProvider>
        </ThemeContext.Provider>
      </body>
    </html>
  );
}
