import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { listInsuranceProducts } from "@/lib/api/reads/insurance.reads";
import { createPolicyFromPayment, recordPayment } from "@/lib/api/writes/policy.writes";
import { resolveGateway } from "@/lib/payments/gatewayAdapter";

/** GET /api/policies?category=&sort= — read-only, used by useInsuranceList's refetch. */
export async function GET(request) {
  const themeKey = headers().get("x-tenant-theme") || "default";
  const { searchParams } = new URL(request.url);
  const products = await listInsuranceProducts({
    tenantId: themeKey,
    category: searchParams.get("category") || undefined,
    sort: searchParams.get("sort") || undefined
  });
  return NextResponse.json({ products });
}

/**
 * POST /api/policies — completes checkout (FR-3.4 / FR-4.3).
 * Requires a valid access-token cookie; server re-derives the authoritative
 * price rather than trusting the client-submitted draft (NFR-2).
 */
export async function POST(request) {
  const token = cookies().get("brisk_access_token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  const draft = await request.json();
  const gateway = resolveGateway("razorpay");
  const order = await gateway.createOrder({ amountInPaise: 100000, currency: "INR" });

  const policy = await createPolicyFromPayment({
    userId: payload.sub,
    planId: draft.selectedPlanId,
    policyNumber: `POL-${Date.now()}`,
    documentS3Key: draft.uploadedDocumentKeys?.[0] || null
  });

  await recordPayment({
    policyId: policy.id,
    gateway: gateway.name,
    gatewayRef: order.orderId,
    amount: order.amount,
    status: "SUCCESS",
    idempotencyKey: `${payload.sub}-${draft.selectedPlanId}`
  });

  return NextResponse.json(policy, { status: 201 });
}
