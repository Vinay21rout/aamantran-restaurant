"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";
import { GoogleReviewPrompt } from "@/components/GoogleReviewPrompt";
import { INITIAL_BOOKINGS, RESTAURANT_INFO } from "@/data/aamantran";
import { BookingRequest } from "@/types/restaurant";

const TIME_SLOTS = [
  "12:30 PM",
  "1:30 PM",
  "2:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
  "9:30 PM",
  "10:15 PM",
];

export default function BookTablePage() {
  const [today, setToday] = useState("2026-12-04");

  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [guests, setGuests] = useState(4);
  const [date, setDate] = useState("2026-12-04");

  useEffect(() => {
    const d = new Date().toISOString().split("T")[0];
    Promise.resolve().then(() => {
      setToday(d);
      setDate(d);
    });
  }, []);
  const [timeSlot, setTimeSlot] = useState("8:00 PM");
  const [seatingPreference, setSeatingPreference] = useState("Family Lounge");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedBooking, setSubmittedBooking] =
    useState<BookingRequest | null>(null);

  // Status Tracker
  const [lookupCode, setLookupCode] = useState("AAM-4821");
  const [lookupResult, setLookupResult] = useState<BookingRequest | null>(
    INITIAL_BOOKINGS[0]
  );
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);

  async function checkStatus(codeToCheck: string) {
    if (!codeToCheck.trim()) return;
    setLookupLoading(true);
    setLookupMessage(null);
    try {
      const res = await fetch(
        `/api/bookings?ref=${encodeURIComponent(codeToCheck.trim())}`
      );
      const data = await res.json();
      if (data?.bookings && data.bookings.length > 0) {
        setLookupResult(data.bookings[0]);
      } else {
        setLookupResult(null);
        setLookupMessage("No reservation found with that reference code.");
      }
    } catch {
      setLookupMessage("Unable to look up status right now.");
    } finally {
      setLookupLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          phone,
          guests,
          date,
          timeSlot,
          seatingPreference,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit booking.");
      }
      setSubmittedBooking(data.booking);
      setLookupCode(data.booking.referenceCode);
      setLookupResult(data.booking);
      setGuestName("");
      setPhone("");
      setNotes("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to submit reservation."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#EA580C] ring-1 ring-[#FED7AA]">
          <CalendarCheck className="h-3.5 w-3.5" />
          Phase 7 · Table Reservation System
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1C1917] sm:text-4xl">
          Reserve Your Table at Aamantran
        </h1>
        <p className="mt-2.5 text-sm text-[#57534E]">
          No advance payment needed. Request a table in 30 seconds and track
          your live confirmation status below.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left: Booking Request Form */}
        <div className="rounded-3xl border border-[#EFE7DA] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          {submittedBooking ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-emerald-700">
                Request Submitted · Pending Staff Approval
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[#1C1917]">
                Ref: {submittedBooking.referenceCode}
              </h2>
              <p className="mt-2 text-xs text-[#57534E]">
                {submittedBooking.guestName} · {submittedBooking.guests} Guests ·{" "}
                {submittedBooking.date} at {submittedBooking.timeSlot}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Link
                  href="/menu"
                  className="rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#EA580C]"
                >
                  Browse Digital Menu →
                </Link>
                <button
                  type="button"
                  onClick={() => setSubmittedBooking(null)}
                  className="rounded-full border border-[#E7DEC8] bg-white px-5 py-2.5 text-xs font-semibold text-[#1C1917]"
                >
                  Make Another Booking
                </button>
              </div>
              <div className="mt-6 text-left">
                <GoogleReviewPrompt contextLabel="Table Request Received!" />
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1C1917]">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g., Aarav Agrawal"
                    className="w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1C1917]">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g., 98271 XXXXX"
                    className="w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1C1917]">
                    Guests
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1C1917]">
                    Date
                  </label>
                  <input
                    required
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1C1917]">
                    Seating Zone
                  </label>
                  <select
                    value={seatingPreference}
                    onChange={(e) => setSeatingPreference(e.target.value)}
                    className="w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:outline-none"
                  >
                    <option value="Family Lounge">Family Lounge</option>
                    <option value="Main Hall">Main Hall</option>
                    <option value="Garden Window">Garden Window</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#1C1917]">
                  Preferred Time Slot (Open till 11:30 PM)
                </label>
                <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`min-h-[40px] rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        timeSlot === slot
                          ? "bg-[#1C1917] text-white"
                          : "border border-[#E7DEC8] bg-[#FFFBF5] text-[#44403C] hover:border-[#F97316]"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#1C1917]">
                  Special Request (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Birthday celebration, high chair, mild spice preference..."
                  className="w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#F97316] py-3.5 text-sm font-bold text-white shadow-md shadow-[#F97316]/25 transition hover:bg-[#EA580C] disabled:opacity-60"
              >
                {submitting ? "Submitting Request..." : "Request Table Reservation"}
              </button>
            </form>
          )}
        </div>

        {/* Right: Live Booking Status Tracker + Location Info */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-[#EFE7DA] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#1C1917]">
              Check Live Booking Status
            </h2>
            <p className="mt-1 text-xs text-[#78716C]">
              Try sample code <strong className="text-[#1C1917]">AAM-4821</strong>{" "}
              or <strong className="text-[#1C1917]">AAM-5190</strong>, or enter your
              reference code.
            </p>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value.toUpperCase())}
                placeholder="AAM-XXXX"
                className="flex-1 rounded-full border border-[#E7DEC8] bg-[#FFFBF5] px-4 py-2 text-xs font-bold uppercase text-[#1C1917] focus:border-[#F97316] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => checkStatus(lookupCode)}
                disabled={lookupLoading}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-semibold text-white hover:bg-[#EA580C]"
              >
                <Search className="h-3.5 w-3.5" />
                Track
              </button>
            </div>

            {lookupResult && (
              <div className="mt-4 rounded-2xl border border-[#EFE7DA] bg-[#FFFBF5] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#1C1917]">
                    {lookupResult.referenceCode}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                      lookupResult.status === "confirmed"
                        ? "bg-emerald-100 text-emerald-800"
                        : lookupResult.status === "declined"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {lookupResult.status === "confirmed" && (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
                    {lookupResult.status === "declined" && (
                      <XCircle className="h-3 w-3" />
                    )}
                    {lookupResult.status === "pending" && (
                      <Sparkles className="h-3 w-3" />
                    )}
                    {lookupResult.status}
                  </span>
                </div>

                <p className="mt-2 text-sm font-bold text-[#1C1917]">
                  {lookupResult.guestName}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-[#57534E]">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3 text-[#F97316]" />
                    {lookupResult.guests} Guests
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#F97316]" />
                    {lookupResult.date} · {lookupResult.timeSlot}
                  </span>
                </div>
                {lookupResult.assignedTable && (
                  <p className="mt-2 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                    Assigned Table: {lookupResult.assignedTable} (
                    {lookupResult.seatingPreference})
                  </p>
                )}
              </div>
            )}

            {lookupMessage && (
              <p className="mt-3 text-xs text-[#78716C]">{lookupMessage}</p>
            )}
          </div>

          {/* Restaurant Quick Info */}
          <div className="rounded-3xl border border-[#EFE7DA] bg-[#FFF7ED]/60 p-6">
            <h3 className="text-sm font-extrabold text-[#1C1917]">
              Need Immediate Seating?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
              For groups larger than 10 or urgent bookings, call our Chakradhar
              Nagar desk directly at{" "}
              <a
                href={RESTAURANT_INFO.phoneHref}
                className="font-bold text-[#EA580C] underline"
              >
                {RESTAURANT_INFO.phone}
              </a>
              .
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-[#44403C]">
              <MapPin className="h-4 w-4 text-[#F97316]" />
              <span>{RESTAURANT_INFO.address}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
