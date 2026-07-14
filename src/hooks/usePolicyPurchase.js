"use client";

import { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  planSelected,
  proposerDetailsSaved,
  documentUploaded,
  draftCleared
} from "@/store/slices/cartSlice";

/**
 * Wraps the entire buy-insurance flow: plan selection, proposer form,
 * document upload (via pre-signed S3 URL), and final purchase submission.
 * Components stay dumb — they just call these functions.
 */
export function usePolicyPurchase() {
  const dispatch = useDispatch();
  const draft = useSelector((s) => s.cart);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const selectPlan = useCallback(
    (planId, premium) => dispatch(planSelected({ planId, premium })),
    [dispatch]
  );

  const saveProposer = useCallback(
    (proposer) => dispatch(proposerDetailsSaved(proposer)),
    [dispatch]
  );

  const uploadDocument = useCallback(
    async (file, tenantId) => {
      const presignRes = await fetch("/api/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId, fileName: file.name, contentType: file.type })
      });
      const { uploadUrl, key } = await presignRes.json();

      await fetch(uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      dispatch(documentUploaded({ key }));
      return key;
    },
    [dispatch]
  );

  const submitPurchase = useCallback(async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Purchase failed");
      const policy = await res.json();
      dispatch(draftCleared());
      return policy;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, [draft, dispatch]);

  return { draft, selectPlan, saveProposer, uploadDocument, submitPurchase, isSubmitting, error };
}
