/**
 * READ-ONLY data access for insurance products/plans.
 * Kept separate from writes so this layer can be aggressively cached
 * (Next.js `fetch` cache / `revalidate`) without ever risking a mutation
 * being accidentally cached too.
 */

import { query } from "@/lib/db/db";

export async function listInsuranceProducts({ tenantId, category, sort } = {}) {
  const clauses = ["tenant_id = $1"];
  const params = [tenantId];

  if (category) {
    params.push(category);
    clauses.push(`category = $${params.length}`);
  }

  const orderBy = sort === "price_asc" ? "base_premium ASC" : "created_at DESC";

  const { rows } = await query(
    `SELECT id, name, category, base_premium, coverage_json
     FROM insurance_products
     WHERE ${clauses.join(" AND ")}
     ORDER BY ${orderBy}`,
    params
  );
  return rows;
}

export async function getInsuranceProductById({ tenantId, productId }) {
  const { rows } = await query(
    `SELECT p.*, json_agg(pl.*) AS plans
     FROM insurance_products p
     LEFT JOIN plans pl ON pl.product_id = p.id
     WHERE p.tenant_id = $1 AND p.id = $2
     GROUP BY p.id`,
    [tenantId, productId]
  );
  return rows[0] || null;
}
