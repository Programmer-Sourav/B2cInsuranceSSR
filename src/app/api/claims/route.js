import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { listClaimsForUser } from "@/lib/api/reads/claims.reads";
import { fileClaim } from "@/lib/api/writes/claims.writes";

function requireUser() {
  const token = cookies().get("brisk_access_token")?.value;
  if (!token) return null;
  try {
    return verifyAccessToken(token);
  } catch {
    return null;
  }
}

/** GET /api/claims — list the logged-in user's claims (FR-5.1). */
export async function GET() {
  const payload = requireUser();
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const claims = await listClaimsForUser({ userId: payload.sub });
  return NextResponse.json({ claims });
}

/** POST /api/claims — file a new claim (FR-5.2). */
export async function POST(request) {
  const payload = requireUser();
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { policyId, incidentDesc, amountClaimed, documentS3Keys } = await request.json();
  const claim = await fileClaim({ policyId, incidentDesc, amountClaimed, documentS3Keys });
  return NextResponse.json(claim, { status: 201 });
}
