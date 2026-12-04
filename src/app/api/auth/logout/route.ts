import { NextResponse } from "next/server";
import { STAFF_COOKIE_NAME } from "@/lib/security";

export async function POST() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(STAFF_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
