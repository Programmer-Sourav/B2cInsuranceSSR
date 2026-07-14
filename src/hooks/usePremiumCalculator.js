"use client";

import { useMemo, useState } from "react";

/**
 * Pure client-side calculator for instant feedback on the product detail
 * page (FR-2.5). Deliberately advisory-only — the server recomputes the
 * authoritative price at checkout (FR-3.4), this hook never persists data.
 */
export function usePremiumCalculator({ basePremium, coverageMultiplierPerLakh = 0.02 }) {
  const [coverageLakhs, setCoverageLakhs] = useState(5);
  const [tenureYears, setTenureYears] = useState(1);

  const estimatedPremium = useMemo(() => {
    const coverageAdd = basePremium * coverageMultiplierPerLakh * coverageLakhs;
    return Math.round((basePremium + coverageAdd) * tenureYears);
  }, [basePremium, coverageMultiplierPerLakh, coverageLakhs, tenureYears]);

  return { coverageLakhs, setCoverageLakhs, tenureYears, setTenureYears, estimatedPremium };
}
