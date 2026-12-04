import { NextRequest, NextResponse } from "next/server";
import {
  getTables,
  rotateTableSecurity,
  updateTableStatus,
} from "@/lib/server-db";
import {
  isValidTableId,
  requireStaffSession,
  sanitizeText,
  signTableQrSig,
} from "@/lib/security";
import { getSupabaseClient } from "@/lib/supabase";
import { TableStatus } from "@/types/restaurant";

export async function GET(request: NextRequest) {
  try {
    const staffSession = requireStaffSession(request);

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("restaurant_tables")
        .select("*")
        .order("id", { ascending: true });
      if (!error && data && data.length > 0) {
        const sanitized = data.map((t) => ({
          id: t.id,
          label: t.label,
          seats: t.seats,
          zone: t.zone,
          status: t.status,
          ...(staffSession
            ? {
                tablePin: t.table_pin ?? "0000",
                qrVersion: t.qr_version ?? 1,
                qrSig: signTableQrSig(t.id, t.qr_version ?? 1),
              }
            : {}),
        }));
        return NextResponse.json({ tables: sanitized, source: "supabase" });
      }
    }

    const tables = await getTables();
    const result = tables.map((t) => ({
      id: t.id,
      label: t.label,
      seats: t.seats,
      zone: t.zone,
      status: t.status,
      ...(staffSession
        ? {
            tablePin: t.tablePin,
            qrVersion: t.qrVersion ?? 1,
            qrSig: signTableQrSig(t.id, t.qrVersion ?? 1),
          }
        : {}),
    }));
    return NextResponse.json({ tables: result, source: "local" });
  } catch (err) {
    console.error("GET /api/tables failed:", err);
    return NextResponse.json(
      { error: "Unable to load tables." },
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
    const id = sanitizeText(body.id, 10).toUpperCase();
    const action = sanitizeText(body.action, 20);
    const status = body.status as TableStatus;

    if (!isValidTableId(id)) {
      return NextResponse.json(
        { error: "Valid table id (T01-T12) is required." },
        { status: 400 }
      );
    }

    if (action === "rotate") {
      const rotated = await rotateTableSecurity(id);
      if (!rotated) {
        return NextResponse.json({ error: "Table not found." }, { status: 404 });
      }
      return NextResponse.json({
        table: {
          ...rotated,
          qrSig: signTableQrSig(rotated.id, rotated.qrVersion ?? 1),
        },
        source: "local",
      });
    }

    if (!["available", "occupied", "reserved"].includes(status)) {
      return NextResponse.json(
        { error: "Valid table status is required." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("restaurant_tables")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single();
      if (!error && data) {
        return NextResponse.json({ table: data, source: "supabase" });
      }
    }

    const table = await updateTableStatus(id, status);
    if (!table) {
      return NextResponse.json({ error: "Table not found." }, { status: 404 });
    }
    return NextResponse.json({
      table: {
        ...table,
        qrSig: signTableQrSig(table.id, table.qrVersion ?? 1),
      },
      source: "local",
    });
  } catch (err) {
    console.error("PATCH /api/tables failed:", err);
    return NextResponse.json(
      { error: "Failed to update table." },
      { status: 500 }
    );
  }
}
