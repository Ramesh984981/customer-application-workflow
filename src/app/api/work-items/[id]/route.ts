import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { WorkItemService } from "@/server/services/work-item.service";
import { prisma } from "@/server/db";
import { RbacGuard } from "@/server/middleware/rbac";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const existing = await prisma.workItem.findUnique({
      where: { id: params.id },
      include: { application: true },
    });

    if (!existing) {
      return jsonError("NOT_FOUND", "Work item not found", 404);
    }

    const canManage = RbacGuard.canManageWorkItem(user, {
      id: existing.applicationId,
      assignedUserId: existing.application.assignedUserId,
      teamId: existing.application.teamId,
    });

    if (!canManage) {
      return jsonError("FORBIDDEN", "You do not have permission to modify this work item.", 403);
    }

    const body = await req.json();

    if (body.status) {
      const updated = await WorkItemService.updateStatus(params.id, body.status, user.id);
      return jsonSuccess(updated);
    }

    const updated = await WorkItemService.update(params.id, body, user.id);
    return jsonSuccess(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
