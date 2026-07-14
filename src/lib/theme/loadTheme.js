import defaultTheme from "../../../config/themes/default.theme.json";
import acmeTheme from "../../../config/themes/acme-insurance.theme.json";

/**
 * Resolves a theme JSON by key. In a real deployment this could come from
 * a DB row or a CDN-hosted config instead of a static import — the rest of
 * the app only depends on this function's return shape, not its source.
 */
const THEMES = {
  default: defaultTheme,
  "acme-insurance": acmeTheme
};

export function loadTheme(themeKey) {
  return THEMES[themeKey] || THEMES.default;
}

/** Flattens theme.colors into CSS custom properties for the <html> root. */
export function themeToCssVariables(theme) {
  return Object.entries(theme.colors)
    .map(([key, value]) => `--brisk-color-${key}: ${value};`)
    .join(" ");
}
