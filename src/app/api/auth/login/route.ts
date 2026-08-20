import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/server/db";
import { signToken, AUTH_COOKIE_NAME } from "@/server/auth/jwt";
import { jsonSuccess, jsonError, handleApiError } from "@/server/api-helper";
import { UserRole } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return jsonError("VALIDATION_ERROR", "Email and password are required.", 422);
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { team: true },
    });

    if (!user) {
      return jsonError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return jsonError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as UserRole,
      teamId: user.teamId,
      teamName: user.team?.name || null,
    };

    const token = signToken(sessionUser);

    const response = jsonSuccess(sessionUser);
    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
