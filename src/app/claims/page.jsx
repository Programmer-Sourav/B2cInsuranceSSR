"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import PageTemplate from "@/components/templates/PageTemplate";
import ClaimForm from "@/components/organisms/ClaimForm";
import { useClaims } from "@/hooks/useClaims";

export default function ClaimsPage() {
  const searchParams = useSearchParams();
  const newPolicy = searchParams.get("newPolicy");
  const { claims, loadClaims } = useClaims();
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  return (
    <PageTemplate>
      <h1>My claims</h1>
      {newPolicy && (
        <p role="status">Policy {newPolicy} issued successfully. You can file a claim any time below.</p>
      )}

      <section aria-labelledby="claims-list-heading">
        <h2 id="claims-list-heading">Claim history</h2>
        {claims.length === 0 ? (
          <p>No claims filed yet.</p>
        ) : (
          <ul>
            {claims.map((c) => (
              <li key={c.id}>
                {c.policy_number} &mdash; {c.status}
              </li>
            ))}
          </ul>
        )}
      </section>

      <button className="brisk-btn brisk-btn--secondary" onClick={() => setShowForm((s) => !s)}>
        {showForm ? "Cancel" : "File a new claim"}
      </button>
      {showForm && <ClaimForm policyId={newPolicy} />}
    </PageTemplate>
  );
}
