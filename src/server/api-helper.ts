import { NextResponse } from "next/server";
import { ApiResponse } from "@/lib/types";

export function jsonSuccess<T>(data: T, meta?: any, status = 200) {
  const body: ApiResponse<T> = {
    success: true,
    data,
    ...(meta && { meta }),
  };
  return NextResponse.json(body, { status });
}

export function jsonError(code: string, message: string, status = 400, details?: any) {
  const body: ApiResponse = {
    success: false,
    error: {
      code,
      message,
      ...(details && { details }),
    },
  };
  return NextResponse.json(body, { status });
}

export function handleApiError(err: any) {
  console.error("[API Error Handler]", err);

  if (err.message === "UNAUTHORIZED") {
    return jsonError("UNAUTHORIZED", "Authentication required to access this resource.", 401);
  }

  if (err.message === "FORBIDDEN") {
    return jsonError("FORBIDDEN", "You do not have permission to perform this action.", 403);
  }

  if (err.message === "CUSTOMER_NOT_FOUND" || err.message === "APPLICATION_NOT_FOUND" || err.message === "WORK_ITEM_NOT_FOUND" || err.message === "USER_NOT_FOUND") {
    return jsonError("NOT_FOUND", err.message.replace(/_/g, " "), 404);
  }

  if (err.message === "CONCURRENCY_CONFLICT") {
    return jsonError(
      "CONCURRENCY_CONFLICT",
      "This record was modified by another user. Please refresh and try again.",
      409
    );
  }

  if (err.code === "INVALID_WORKFLOW_TRANSITION" || err.message?.includes("Invalid transition") || err.message?.includes("terminal state")) {
    return jsonError("INVALID_WORKFLOW_TRANSITION", err.message, 422);
  }

  if (err.message === "CUSTOMER_EMAIL_EXISTS") {
    return jsonError("DUPLICATE_EMAIL", "A customer with this email address already exists.", 409);
  }

  return jsonError("INTERNAL_ERROR", err.message || "An unexpected error occurred.", 500);
}
