import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { ApplicationService } from "@/server/services/application.service";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(req.url);

    const filters = {
      search: searchParams.get("search") || undefined,
      status: searchParams.get("status") || undefined,
      priority: searchParams.get("priority") || undefined,
      assignedUserId: searchParams.get("assignedUserId") || undefined,
      teamId: searchParams.get("teamId") || undefined,
      customerId: searchParams.get("customerId") || undefined,
      startDate: searchParams.get("startDate") || undefined,
      endDate: searchParams.get("endDate") || undefined,
      page: parseInt(searchParams.get("page") || "1", 10),
      limit: parseInt(searchParams.get("limit") || "10", 10),
    };

    const result = await ApplicationService.list(filters, user);
    return jsonSuccess(result.applications, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const { customerId, title, type, description, priority, assignedUserId, teamId } = body;

    if (!customerId || !title || !type || !description) {
      return jsonError(
        "VALIDATION_ERROR",
        "Customer ID, title, type, and description are required.",
        422
      );
    }

    const application = await ApplicationService.create(
      {
        customerId,
        title,
        type,
        description,
        priority,
        assignedUserId,
        teamId,
      },
      user
    );

    return jsonSuccess(application, undefined, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
