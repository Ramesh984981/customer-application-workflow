import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { ApplicationService } from "@/server/services/application.service";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";
import { ApplicationStatus } from "@/lib/types";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const { status } = body;

    if (!status) {
      return jsonError("VALIDATION_ERROR", "Target status is required.", 422);
    }

    const updated = await ApplicationService.transitionStatus(
      params.id,
      status as ApplicationStatus,
      user
    );

    return jsonSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
