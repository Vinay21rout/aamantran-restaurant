import { NextRequest, NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/security";

export async function GET(request: NextRequest) {
  const session = requireStaffSession(request);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  return NextResponse.json({
    authenticated: true,
    email: session.email,
  });
}
