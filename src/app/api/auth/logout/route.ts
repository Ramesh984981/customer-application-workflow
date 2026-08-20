import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/server/auth/jwt";
import { jsonSuccess } from "@/server/api-helper";

export async function POST() {
  const response = jsonSuccess({ loggedOut: true });
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    maxAge: 0,
    path: "/",
  });
  return response;
}
