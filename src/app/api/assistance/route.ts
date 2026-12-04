import { NextRequest, NextResponse } from "next/server";
import {
  createAssistanceRequest,
  getAssistanceRequests,
  getTableById,
  resolveAssistanceRequest,
} from "@/lib/server-db";
import {
  checkRateLimit,
  getTableSessionFromRequest,
  isValidTableId,
  requireStaffSession,
  sanitizeText,
  verifyTableQrSig,
} from "@/lib/security";
import { getSupabaseClient } from "@/lib/supabase";
import { TableAssistanceRequest } from "@/types/restaurant";

export async function GET(request: NextRequest) {
  if (!requireStaffSession(request)) {
    return NextResponse.json(
      { error: "Staff authentication required." },
      { status: 401 }
    );
  }

  try {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("table_assistance_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        const mapped = data.map((r) => ({
          id: r.id,
          tableId: r.table_id,
          type: r.request_type,
          details: r.details,
          items: r.items ?? undefined,
          status: r.status,
          createdAt: r.created_at,
        }));
        return NextResponse.json({ requests: mapped, source: "supabase" });
      }
    }

    const requests = await getAssistanceRequests();
    return NextResponse.json({ requests, source: "local" });
  } catch (err) {
    console.error("GET /api/assistance failed:", err);
    return NextResponse.json(
      { error: "Unable to load table requests." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!checkRateLimit(request, "table-assistance", 25, 60_000)) {
    return NextResponse.json(
      { error: "Too many table requests. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const tableId = sanitizeText(body.tableId, 10).toUpperCase();
    const type = body.type as TableAssistanceRequest["type"];
    const details = sanitizeText(body.details, 240);
    const sig = sanitizeText(body.sig, 64);
    const tablePin = sanitizeText(body.tablePin, 10);
    const rawItems = Array.isArray(body.items) ? body.items : undefined;
    const items = rawItems?.slice(0, 25).map((item: Record<string, unknown>) => ({
      name: sanitizeText(item.name, 80),
      quantity: Math.max(1, Math.min(20, Number(item.quantity) || 1)),
      price: Math.max(0, Math.min(10000, Number(item.price) || 0)),
    }));

    if (
      !isValidTableId(tableId) ||
      !["assistance", "water", "bill", "order"].includes(type) ||
      !details
    ) {
      return NextResponse.json(
        {
          error:
            "Valid table ID (T01-T12), request type, and details are required.",
        },
        { status: 400 }
      );
    }

    // Anti-Fake-Order Check: prevent someone from ordering onto another person's table
    const tableRecord = await getTableById(tableId);
    if (!tableRecord) {
      return NextResponse.json({ error: "Table not found." }, { status: 404 });
    }
    const currentVersion = tableRecord.qrVersion ?? 1;
    const staffSession = requireStaffSession(request);
    const tableCookie = getTableSessionFromRequest(request);
    const validCookie = Boolean(
      tableCookie &&
        tableCookie.tableId === tableId &&
        tableCookie.qrVersion === currentVersion
    );
    const validSig = Boolean(
      sig && verifyTableQrSig(tableId, currentVersion, sig)
    );
    const validPin = Boolean(
      tablePin && tableRecord.tablePin && tablePin === tableRecord.tablePin
    );

    if (!staffSession && !validCookie && !validSig && !validPin) {
      return NextResponse.json(
        {
          error:
            "Table verification required. Please scan the QR code on your own table or enter that table's 4-digit code.",
        },
        { status: 403 }
      );
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("table_assistance_requests")
        .insert({
          table_id: tableId,
          request_type: type,
          details,
          items: items ?? null,
          status: "open",
        })
        .select()
        .single();
      if (!error && data) {
        return NextResponse.json(
          { request: data, source: "supabase" },
          { status: 201 }
        );
      }
    }

    const created = await createAssistanceRequest({
      tableId,
      type,
      details,
      items,
    });
    return NextResponse.json(
      { request: created, source: "local" },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/assistance failed:", err);
    return NextResponse.json(
      { error: "Failed to submit table request." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!requireStaffSession(request)) {
    return NextResponse.json(
      { error: "Staff authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const id = sanitizeText(body.id, 60);
    if (!id) {
      return NextResponse.json(
        { error: "Request id is required." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("table_assistance_requests")
        .update({ status: "resolved" })
        .eq("id", id)
        .select()
        .single();
      if (!error && data) {
        return NextResponse.json({ request: data, source: "supabase" });
      }
    }

    const resolved = await resolveAssistanceRequest(id);
    if (!resolved) {
      return NextResponse.json(
        { error: "Request not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ request: resolved, source: "local" });
  } catch (err) {
    console.error("PATCH /api/assistance failed:", err);
    return NextResponse.json(
      { error: "Failed to resolve table request." },
      { status: 500 }
    );
  }
}
