"use client";

import { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  incidentDescChanged,
  amountChanged,
  documentAdded,
  submitStarted,
  submitSucceeded,
  submitFailed
} from "@/store/slices/claimsSlice";

/** Wraps the "file a claim" flow (FR-5.2), mirrors usePolicyPurchase's shape. */
export function useClaims() {
  const dispatch = useDispatch();
  const draft = useSelector((s) => s.claims);
  const [claims, setClaims] = useState([]);

  const setIncidentDesc = useCallback((v) => dispatch(incidentDescChanged(v)), [dispatch]);
  const setAmount = useCallback((v) => dispatch(amountChanged(v)), [dispatch]);
  const addDocumentKey = useCallback((key) => dispatch(documentAdded(key)), [dispatch]);

  const submitClaim = useCallback(
    async (policyId) => {
      dispatch(submitStarted());
      try {
        const res = await fetch("/api/claims", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            policyId,
            incidentDesc: draft.draftIncidentDesc,
            amountClaimed: draft.draftAmount,
            documentS3Keys: draft.draftDocumentKeys
          }),
          credentials: "include"
        });
        if (!res.ok) throw new Error("Claim submission failed");
        dispatch(submitSucceeded());
        return await res.json();
      } catch (err) {
        dispatch(submitFailed());
        return null;
      }
    },
    [draft, dispatch]
  );

  const loadClaims = useCallback(async () => {
    const res = await fetch("/api/claims", { credentials: "include" });
    const data = await res.json();
    setClaims(data.claims || []);
  }, []);

  return { draft, claims, setIncidentDesc, setAmount, addDocumentKey, submitClaim, loadClaims };
}
