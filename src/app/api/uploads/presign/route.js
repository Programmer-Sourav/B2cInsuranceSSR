import { NextResponse } from "next/server";
import { createUploadUrl } from "@/lib/s3/s3Client";

/**
 * POST /api/uploads/presign
 * Returns a short-lived S3 pre-signed PUT URL so the browser uploads KYC/
 * claim documents directly to S3 (FR-3.3 / FR-5.2) — this server never
 * touches the file bytes.
 */
export async function POST(request) {
  const { tenantId, fileName, contentType } = await request.json();
  const key = `uploads/${Date.now()}-${fileName}`;
  const { url, key: namespacedKey } = await createUploadUrl({ tenantId, key, contentType });
  return NextResponse.json({ uploadUrl: url, key: namespacedKey });
}
