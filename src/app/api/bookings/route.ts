import { NextRequest, NextResponse } from "next/server";
import { createBooking, getBookings, updateBooking } from "@/lib/server-db";
import {
  checkRateLimit,
  isValidIndianPhone,
  isValidTableId,
  requireStaffSession,
  sanitizeText,
} from "@/lib/security";
import { getSupabaseClient } from "@/lib/supabase";
import { BookingStatus } from "@/types/restaurant";

export async function GET(request: NextRequest) {
  try {
    const ref = sanitizeText(request.nextUrl.searchParams.get("ref"), 20).toUpperCase();
    const staffSession = requireStaffSession(request);

    // Protect full guest list/phone numbers: public callers must supply a specific reference code.
    if (!staffSession && !ref) {
      return NextResponse.json(
        { error: "Provide a booking reference code or sign in as staff." },
        { status: 401 }
      );
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      const query = supabase
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false });
      const { data, error } = ref
        ? await query.eq("reference_code", ref)
        : await query;
      if (!error && data) {
        const mapped = data.map((row) => ({
          id: row.id,
          referenceCode: row.reference_code,
          guestName: row.guest_name,
          phone: staffSession ? row.phone : "••••••" + String(row.phone).slice(-4),
          guests: row.guests,
          date: row.booking_date,
          timeSlot: row.time_slot,
          seatingPreference: row.seating_preference,
          notes: row.notes ?? undefined,
          status: row.status,
          assignedTable: row.assigned_table ?? undefined,
          createdAt: row.created_at,
        }));
        return NextResponse.json({ bookings: mapped, source: "supabase" });
      }
    }

    const bookings = await getBookings();
    const filtered = ref
      ? bookings
          .filter((b) => b.referenceCode.toUpperCase() === ref)
          .map((b) =>
            staffSession
              ? b
              : { ...b, phone: "••••••" + b.phone.slice(-4) }
          )
      : bookings;
    return NextResponse.json({ bookings: filtered, source: "local" });
  } catch (err) {
    console.error("GET /api/bookings failed:", err);
    return NextResponse.json(
      { error: "Unable to fetch bookings." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!checkRateLimit(request, "create-booking", 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many reservation requests. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const guestName = sanitizeText(body.guestName, 80);
    const phone = sanitizeText(body.phone, 20);
    const guests = Number(body.guests ?? 2);
    const date = sanitizeText(body.date, 20);
    const timeSlot = sanitizeText(body.timeSlot, 20);
    const seatingPreference = sanitizeText(body.seatingPreference || "Main Hall", 40);
    const notes = body.notes ? sanitizeText(body.notes, 240) : undefined;

    if (!guestName || !phone || !date || !timeSlot) {
      return NextResponse.json(
        { error: "Guest name, phone, date, and time slot are required." },
        { status: 400 }
      );
    }
    if (!isValidIndianPhone(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }
    if (Number.isNaN(guests) || guests < 1 || guests > 20) {
      return NextResponse.json(
        { error: "Guest count must be between 1 and 20." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      const code = `AAM-${Math.floor(1000 + Math.random() * 9000)}`;
      const { data, error } = await supabase
        .from("bookings")
        .insert({
          reference_code: code,
          guest_name: guestName,
          phone,
          guests,
          booking_date: date,
          time_slot: timeSlot,
          seating_preference: seatingPreference,
          notes,
          status: "pending",
        })
        .select()
        .single();
      if (!error && data) {
        return NextResponse.json(
          {
            booking: {
              id: data.id,
              referenceCode: data.reference_code,
              guestName: data.guest_name,
              phone: data.phone,
              guests: data.guests,
              date: data.booking_date,
              timeSlot: data.time_slot,
              seatingPreference: data.seating_preference,
              notes: data.notes ?? undefined,
              status: data.status,
              assignedTable: data.assigned_table ?? undefined,
              createdAt: data.created_at,
            },
            source: "supabase",
          },
          { status: 201 }
        );
      }
    }

    const booking = await createBooking({
      guestName,
      phone,
      guests,
      date,
      timeSlot,
      seatingPreference,
      notes,
    });
    return NextResponse.json({ booking, source: "local" }, { status: 201 });
  } catch (err) {
    console.error("POST /api/bookings failed:", err);
    return NextResponse.json(
      { error: "Could not submit booking request." },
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
    const status = body.status as BookingStatus;
    const assignedTable = body.assignedTable
      ? sanitizeText(body.assignedTable, 10).toUpperCase()
      : undefined;

    if (!id || !["pending", "confirmed", "declined"].includes(status)) {
      return NextResponse.json(
        { error: "Valid booking id and status are required." },
        { status: 400 }
      );
    }
    if (assignedTable && !isValidTableId(assignedTable)) {
      return NextResponse.json(
        { error: "Invalid table assignment." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("bookings")
        .update({
          status,
          assigned_table: assignedTable ?? null,
        })
        .eq("id", id)
        .select()
        .single();
      if (!error && data) {
        return NextResponse.json({ booking: data, source: "supabase" });
      }
    }

    const updated = await updateBooking(id, { status, assignedTable });
    if (!updated) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    return NextResponse.json({ booking: updated, source: "local" });
  } catch (err) {
    console.error("PATCH /api/bookings failed:", err);
    return NextResponse.json(
      { error: "Failed to update booking." },
      { status: 500 }
    );
  }
}
