import jwt from "jsonwebtoken";
import { SessionUser } from "@/lib/types";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-development-only";
export const AUTH_COOKIE_NAME = "auth_token";

export function signToken(user: SessionUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionUser;
  } catch (err) {
    return null;
  }
}
