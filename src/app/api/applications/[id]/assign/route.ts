import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { ApplicationService } from "@/server/services/application.service";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const { assignedUserId } = body;

    const updated = await ApplicationService.assign(
      params.id,
      assignedUserId || null,
      user
    );

    return jsonSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
