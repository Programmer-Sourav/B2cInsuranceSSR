"use client";

import PriceTag from "../atoms/PriceTag";
import { usePremiumCalculator } from "@/hooks/usePremiumCalculator";

/** Organism: the only interactive piece on an otherwise server-rendered detail page. */
export default function PremiumCalculator({ basePremium }) {
  const { coverageLakhs, setCoverageLakhs, tenureYears, setTenureYears, estimatedPremium } =
    usePremiumCalculator({ basePremium });

  return (
    <aside className="brisk-calculator" aria-label="Premium calculator">
      <h2>Estimate your premium</h2>
      <label htmlFor="coverage">Coverage (in lakhs): {coverageLakhs}</label>
      <input
        id="coverage"
        type="range"
        min="1"
        max="50"
        value={coverageLakhs}
        onChange={(e) => setCoverageLakhs(Number(e.target.value))}
      />
      <label htmlFor="tenure">Tenure (years): {tenureYears}</label>
      <input
        id="tenure"
        type="range"
        min="1"
        max="5"
        value={tenureYears}
        onChange={(e) => setTenureYears(Number(e.target.value))}
      />
      <p>
        Estimated premium: <PriceTag amount={estimatedPremium} />
      </p>
    </aside>
  );
}
