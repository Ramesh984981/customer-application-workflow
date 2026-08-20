import { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth/session";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("UNAUTHORIZED", "Not authenticated", 401);
    }
    return jsonSuccess(user);
  } catch (err) {
    return handleApiError(err);
  }
}
