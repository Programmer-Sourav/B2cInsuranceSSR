import { query } from "@/lib/db/db";

export async function listClaimsForUser({ userId }) {
  const { rows } = await query(
    `SELECT c.*, p.policy_number
     FROM claims c
     JOIN policies p ON p.id = c.policy_id
     WHERE p.user_id = $1
     ORDER BY c.created_at DESC`,
    [userId]
  );
  return rows;
}

export async function getClaimStatusHistory({ claimId }) {
  const { rows } = await query(
    `SELECT status, note, changed_at
     FROM claim_status_history
     WHERE claim_id = $1
     ORDER BY changed_at ASC`,
    [claimId]
  );
  return rows;
}
