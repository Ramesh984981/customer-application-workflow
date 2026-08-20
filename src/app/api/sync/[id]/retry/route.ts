import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { ExternalSyncService } from "@/server/services/external-sync.service";
import { prisma } from "@/server/db";
import { RbacGuard } from "@/server/middleware/rbac";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const syncRecord = await prisma.syncRecord.findUnique({
      where: { id: params.id },
      include: { application: true },
    });

    if (!syncRecord) {
      return jsonError("NOT_FOUND", "Sync record not found", 404);
    }

    const canRetry = RbacGuard.canRetrySync(user, {
      id: syncRecord.application.id,
      assignedUserId: syncRecord.application.assignedUserId,
      teamId: syncRecord.application.teamId,
    });

    if (!canRetry) {
      return jsonError("FORBIDDEN", "Only Administrators and Team Managers can retry sync operations.", 403);
    }

    const updated = await ExternalSyncService.retrySync(params.id, user.id);
    return jsonSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
