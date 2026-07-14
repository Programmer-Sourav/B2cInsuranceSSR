"use client";

import { createContext, useContext } from "react";

/**
 * Theme is resolved server-side (middleware -> root layout) and passed down
 * once via context, so any client component can read tenant colors/copy/
 * feature flags without prop-drilling.
 */
export const ThemeContext = createContext(null);

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("useTheme must be used within ThemeContext.Provider");
  return theme;
}
