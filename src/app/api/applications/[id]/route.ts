import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { ApplicationService } from "@/server/services/application.service";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const application = await ApplicationService.getById(params.id, user);
    if (!application) {
      return jsonError("NOT_FOUND", "Application not found", 404);
    }
    return jsonSuccess(application);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const body = await req.json();

    if (typeof body.version !== "number") {
      return jsonError(
        "VALIDATION_ERROR",
        "Version number is required for optimistic concurrency control.",
        422
      );
    }

    const updated = await ApplicationService.update(params.id, body, user);
    return jsonSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
