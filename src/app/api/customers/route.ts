import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { CustomerService } from "@/server/services/customer.service";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || undefined;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    const result = await CustomerService.list(search, page, limit);
    return jsonSuccess(result.customers, {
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
    await requireAuth();
    const body = await req.json();
    const { firstName, lastName, email, phone, address, company } = body;

    if (!firstName || !lastName || !email || !phone || !address) {
      return jsonError(
        "VALIDATION_ERROR",
        "First name, last name, email, phone, and address are required fields.",
        422
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return jsonError("VALIDATION_ERROR", "Invalid email format.", 422);
    }

    const customer = await CustomerService.create({
      firstName,
      lastName,
      email,
      phone,
      address,
      company,
    });

    return jsonSuccess(customer, undefined, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
