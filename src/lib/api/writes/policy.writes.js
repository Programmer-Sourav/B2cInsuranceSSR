import { query } from "@/lib/db/db";

export async function createPolicyFromPayment({ userId, planId, policyNumber, documentS3Key }) {
  const { rows } = await query(
    `INSERT INTO policies (user_id, plan_id, status, policy_number, document_s3_key, purchased_at)
     VALUES ($1, $2, 'ACTIVE', $3, $4, now())
     RETURNING id, policy_number, status`,
    [userId, planId, policyNumber, documentS3Key]
  );
  return rows[0];
}

export async function recordPayment({ policyId, gateway, gatewayRef, amount, status, idempotencyKey }) {
  const { rows } = await query(
    `INSERT INTO payments (policy_id, gateway, gateway_ref, amount, status, idempotency_key)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (idempotency_key) DO NOTHING
     RETURNING id, status`,
    [policyId, gateway, gatewayRef, amount, status, idempotencyKey]
  );
  return rows[0] || null;
}
