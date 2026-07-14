"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import PageTemplate from "@/components/templates/PageTemplate";
import FormField from "@/components/molecules/FormField";
import Button from "@/components/atoms/Button";
import { usePolicyPurchase } from "@/hooks/usePolicyPurchase";
import { useTheme } from "@/hooks/useTheme";

/**
 * Multi-step checkout (FR-3). Client component because it's inherently
 * interactive (stepper, form state) — but note ALL data mutation goes
 * through usePolicyPurchase, never inline fetch() calls here (SRP).
 */
export default function CheckoutPage() {
  const theme = useTheme();
  const router = useRouter();
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId");

  const { selectPlan, saveProposer, uploadDocument, submitPurchase, isSubmitting, error } =
    usePolicyPurchase();
  const [step, setStep] = useState(1);
  const [proposer, setProposer] = useState({ name: "", dob: "", pan: "" });

  function handleProposerNext(e) {
    e.preventDefault();
    saveProposer(proposer);
    setStep(2);
  }

  async function handleDocUpload(e) {
    const file = e.target.files?.[0];
    if (file) await uploadDocument(file, theme.themeKey);
  }

  async function handleFinalSubmit() {
    selectPlan(planId, null);
    const policy = await submitPurchase();
    if (policy) router.push(`/claims?newPolicy=${policy.policy_number}`);
  }

  return (
    <PageTemplate>
      <h1>Checkout</h1>
      <ol className="brisk-steps" aria-label="Checkout progress">
        <li aria-current={step === 1 ? "step" : undefined}>1. Proposer details</li>
        <li aria-current={step === 2 ? "step" : undefined}>2. Documents</li>
        <li aria-current={step === 3 ? "step" : undefined}>3. Review &amp; pay</li>
      </ol>

      {step === 1 && (
        <form onSubmit={handleProposerNext}>
          <FormField
            label="Full name"
            id="name"
            required
            value={proposer.name}
            onChange={(e) => setProposer((p) => ({ ...p, name: e.target.value }))}
          />
          <FormField
            label="Date of birth"
            id="dob"
            type="date"
            required
            value={proposer.dob}
            onChange={(e) => setProposer((p) => ({ ...p, dob: e.target.value }))}
          />
          <Button type="submit">Continue</Button>
        </form>
      )}

      {step === 2 && (
        <div>
          <FormField label="Upload ID proof" id="doc" type="file" onChange={handleDocUpload} />
          <Button onClick={() => setStep(3)}>Continue</Button>
        </div>
      )}

      {step === 3 && (
        <div>
          <p>Review your details, then complete payment.</p>
          {error && <p role="alert" className="brisk-field-error">{error}</p>}
          <Button onClick={handleFinalSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Processing\u2026" : "Pay & buy policy"}
          </Button>
        </div>
      )}
    </PageTemplate>
  );
}
