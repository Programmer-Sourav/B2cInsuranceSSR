import { query } from "@/lib/db/db";

export async function getUserPolicies({ userId }) {
  const { rows } = await query(
    `SELECT po.id, po.policy_number, po.status, po.document_s3_key, pl.tier_name, ip.name AS product_name
     FROM policies po
     JOIN plans pl ON pl.id = po.plan_id
     JOIN insurance_products ip ON ip.id = pl.product_id
     WHERE po.user_id = $1
     ORDER BY po.purchased_at DESC`,
    [userId]
  );
  return rows;
}
