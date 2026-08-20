import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { CustomerService } from "@/server/services/customer.service";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth();
    const customer = await CustomerService.getById(params.id);
    if (!customer) {
      return jsonError("NOT_FOUND", "Customer not found", 404);
    }
    return jsonSuccess(customer);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth();
    const body = await req.json();
    const customer = await CustomerService.update(params.id, body);
    return jsonSuccess(customer);
  } catch (err) {
    return handleApiError(err);
  }
}
