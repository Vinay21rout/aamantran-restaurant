import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getStaffEmail,
  getStaffPasscode,
  sanitizeText,
  signStaffSession,
  STAFF_COOKIE_NAME,
} from "@/lib/security";
import { getSupabaseClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  if (!checkRateLimit(request, "staff-login", 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const email = sanitizeText(body.email, 120).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and passcode are required." },
        { status: 400 }
      );
    }

    let verified = false;

    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (!error) {
        verified = true;
      }
    }

    if (!verified && email === getStaffEmail() && password === getStaffPasscode()) {
      verified = true;
    }

    if (!verified) {
      return NextResponse.json(
        { error: "Invalid staff email or passcode." },
        { status: 401 }
      );
    }

    const token = signStaffSession(email);
    const response = NextResponse.json({
      authenticated: true,
      email,
    });
    response.cookies.set(STAFF_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process sign-in request." },
      { status: 500 }
    );
  }
}
