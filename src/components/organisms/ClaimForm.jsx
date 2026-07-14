"use client";

import { useState } from "react";
import FormField from "../molecules/FormField";
import Button from "../atoms/Button";
import { useClaims } from "@/hooks/useClaims";
import { useTheme } from "@/hooks/useTheme";

export default function ClaimForm({ policyId }) {
  const theme = useTheme();
  const { draft, setIncidentDesc, setAmount, addDocumentKey, submitClaim } = useClaims();
  const [submitted, setSubmitted] = useState(false);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const presignRes = await fetch("/api/uploads/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId: theme.themeKey, fileName: file.name, contentType: file.type })
    });
    const { uploadUrl, key } = await presignRes.json();
    await fetch(uploadUrl, { method: "PUT", body: file });
    addDocumentKey(key);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const result = await submitClaim(policyId);
    if (result) setSubmitted(true);
  }

  if (submitted) {
    return <p role="status">Your claim has been submitted and is under review.</p>;
  }

  return (
    <form onSubmit={handleSubmit}>
      <FormField
        label="Describe what happened"
        id="incidentDesc"
        as="textarea"
        value={draft.draftIncidentDesc}
        onChange={(e) => setIncidentDesc(e.target.value)}
        required
      />
      <FormField
        label="Amount claimed (\u20b9)"
        id="amount"
        type="number"
        value={draft.draftAmount || ""}
        onChange={(e) => setAmount(Number(e.target.value))}
        required
      />
      <FormField label="Supporting document" id="document" type="file" onChange={handleFileChange} />
      <Button type="submit">Submit claim</Button>
    </form>
  );
}
