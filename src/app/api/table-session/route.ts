import { NextRequest, NextResponse } from "next/server";
import { getTableById } from "@/lib/server-db";
import {
  checkRateLimit,
  getTableSessionFromRequest,
  isValidTableId,
  sanitizeText,
  signTableSessionCookie,
  TABLE_COOKIE_NAME,
  verifyTableQrSig,
} from "@/lib/security";

export async function GET(request: NextRequest) {
  const session = getTableSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ verifiedTableId: null });
  }

  const table = await getTableById(session.tableId);
  const currentVersion = table?.qrVersion ?? 1;
  if (!table || session.qrVersion !== currentVersion) {
    const res = NextResponse.json({ verifiedTableId: null });
    res.cookies.set(TABLE_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return res;
  }

  return NextResponse.json({ verifiedTableId: session.tableId });
}

export async function POST(request: NextRequest) {
  if (!checkRateLimit(request, "table-verify", 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many table verification attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const tableId = sanitizeText(body.tableId, 10).toUpperCase();
    const sig = sanitizeText(body.sig, 64);
    const tablePin = sanitizeText(body.tablePin, 10);

    if (!isValidTableId(tableId)) {
      return NextResponse.json(
        { error: "Invalid table number." },
        { status: 400 }
      );
    }

    const table = await getTableById(tableId);
    if (!table) {
      return NextResponse.json({ error: "Table not found." }, { status: 404 });
    }

    const currentVersion = table.qrVersion ?? 1;
    const validBySig = Boolean(sig && verifyTableQrSig(tableId, currentVersion, sig));
    const validByPin = Boolean(
      tablePin && table.tablePin && tablePin === table.tablePin
    );

    if (!validBySig && !validByPin) {
      return NextResponse.json(
        {
          error:
            "Could not verify this table. Please scan the physical QR card on your table or enter the 4-digit Table Code.",
        },
        { status: 403 }
      );
    }

    const cookieValue = signTableSessionCookie(tableId, currentVersion);
    const response = NextResponse.json({
      verified: true,
      verifiedTableId: tableId,
    });
    response.cookies.set(TABLE_COOKIE_NAME, cookieValue, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 3,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to verify table session." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ verifiedTableId: null });
  response.cookies.set(TABLE_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
