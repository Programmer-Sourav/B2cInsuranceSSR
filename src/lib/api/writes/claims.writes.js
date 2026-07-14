import { query } from "@/lib/db/db";

export async function fileClaim({ policyId, incidentDesc, amountClaimed, documentS3Keys }) {
  const { rows } = await query(
    `INSERT INTO claims (policy_id, status, incident_desc, amount_claimed, document_s3_keys, created_at)
     VALUES ($1, 'SUBMITTED', $2, $3, $4, now())
     RETURNING id, status, created_at`,
    [policyId, incidentDesc, amountClaimed, documentS3Keys]
  );
  return rows[0];
}

export async function updateClaimStatus({ claimId, status, note }) {
  await query(`UPDATE claims SET status = $1 WHERE id = $2`, [status, claimId]);
  const { rows } = await query(
    `INSERT INTO claim_status_history (claim_id, status, note, changed_at)
     VALUES ($1, $2, $3, now()) RETURNING id`,
    [claimId, status, note]
  );
  return rows[0];
}
