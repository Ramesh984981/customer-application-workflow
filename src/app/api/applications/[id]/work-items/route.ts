import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { WorkItemService } from "@/server/services/work-item.service";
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

    const canManage = RbacGuard.canManageWorkItem(user, {
      id: app.id,
      assignedUserId: app.assignedUserId,
      teamId: app.teamId,
    });

    if (!canManage) {
      return jsonError("FORBIDDEN", "You cannot manage work items for this application.", 403);
    }

    const body = await req.json();
    const { title, description, assignedUserId, priority, dueDate } = body;

    if (!title) {
      return jsonError("VALIDATION_ERROR", "Work item title is required.", 422);
    }

    const workItem = await WorkItemService.create(
      {
        applicationId: params.id,
        title,
        description,
        assignedUserId,
        priority,
        dueDate,
      },
      user.id
    );

    return jsonSuccess(workItem, undefined, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
