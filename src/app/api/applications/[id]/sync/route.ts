import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { ExternalSyncService } from "@/server/services/external-sync.service";
import { ApplicationService } from "@/server/services/application.service";
import { RbacGuard } from "@/server/middleware/rbac";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const app = await ApplicationService.getById(params.id, user);
    if (!app) {
      return jsonError("NOT_FOUND", "Application not found", 404);
    }

    const canRetry = RbacGuard.canRetrySync(user, {
      id: app.id,
      assignedUserId: app.assignedUserId,
      teamId: app.teamId,
    });

    if (!canRetry) {
      return jsonError("FORBIDDEN", "Only Administrators and Team Managers can trigger external sync.", 403);
    }

    const syncRecord = await ExternalSyncService.triggerSyncForApplication(params.id, user.id);
    return jsonSuccess(syncRecord);
  } catch (err) {
    return handleApiError(err);
  }
}
