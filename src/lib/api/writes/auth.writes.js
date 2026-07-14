/**
 * WRITE-ONLY data access for auth (create user, persist refresh-token
 * version for revocation, etc). Never re-exported alongside reads/*.
 */

import { query } from "@/lib/db/db";

export async function createUser({ tenantId, email, passwordHash }) {
  const { rows } = await query(
    `INSERT INTO users (tenant_id, email, password_hash, created_at)
     VALUES ($1, $2, $3, now())
     RETURNING id, tenant_id, email`,
    [tenantId, email, passwordHash]
  );
  return rows[0];
}

export async function findUserByEmail({ tenantId, email }) {
  const { rows } = await query(
    `SELECT id, tenant_id, email, password_hash FROM users WHERE tenant_id = $1 AND email = $2`,
    [tenantId, email]
  );
  return rows[0] || null;
}
