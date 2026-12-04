import crypto from "crypto";
import { NextRequest } from "next/server";

export const STAFF_COOKIE_NAME = "aamantran_staff_session";
export const TABLE_COOKIE_NAME = "aamantran_table_session";

function getSessionSecret(): string {
  return (
    process.env.STAFF_SESSION_SECRET ||
    "aamantran-raigarh-local-pitch-secret-change-in-prod"
  );
}

export function getStaffPasscode(): string {
  return process.env.STAFF_PORTAL_PASSCODE || "aamantran2026";
}

export function getStaffEmail(): string {
  return (process.env.STAFF_PORTAL_EMAIL || "staff@aamantran.in").toLowerCase();
}

export interface StaffSessionPayload {
  email: string;
  role: "staff";
  exp: number;
}

export function signStaffSession(email: string): string {
  const payload: StaffSessionPayload = {
    email,
    role: "staff",
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours shift session
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyStaffSessionToken(
  token: string | undefined
): StaffSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as StaffSessionPayload;
    if (!parsed.exp || parsed.exp < Date.now() || parsed.role !== "staff") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function requireStaffSession(
  request: NextRequest
): StaffSessionPayload | null {
  const token = request.cookies.get(STAFF_COOKIE_NAME)?.value;
  return verifyStaffSessionToken(token);
}

export function sanitizeText(value: unknown, maxLength = 240): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function isValidIndianPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 13;
}

export function isValidTableId(tableId: string): boolean {
  return /^T(0[1-9]|1[0-2])$/.test(tableId);
}

// ============================================================
// ANTI-FAKE-ORDER TABLE QR & SESSION SIGNING
// ============================================================

export function signTableQrSig(tableId: string, qrVersion = 1): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(`qr:${tableId}:v${qrVersion}`)
    .digest("base64url")
    .slice(0, 22);
}

export function verifyTableQrSig(
  tableId: string,
  qrVersion: number,
  sig: string | undefined
): boolean {
  if (!sig || !isValidTableId(tableId)) return false;
  const expected = signTableQrSig(tableId, qrVersion);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export interface TableSessionPayload {
  tableId: string;
  qrVersion: number;
  exp: number;
}

export function signTableSessionCookie(
  tableId: string,
  qrVersion: number
): string {
  const payload: TableSessionPayload = {
    tableId,
    qrVersion,
    exp: Date.now() + 1000 * 60 * 60 * 3, // 3-hour dining session
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(`tbl:${encoded}`)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyTableSessionToken(
  token: string | undefined
): TableSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(`tbl:${encoded}`)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as TableSessionPayload;
    if (
      !parsed.exp ||
      parsed.exp < Date.now() ||
      !isValidTableId(parsed.tableId)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getTableSessionFromRequest(
  request: NextRequest
): TableSessionPayload | null {
  const token = request.cookies.get(TABLE_COOKIE_NAME)?.value;
  return verifyTableSessionToken(token);
}

// Lightweight per-IP sliding window rate limiter for public POST endpoints
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  request: NextRequest,
  bucket: string,
  maxRequests = 20,
  windowMs = 60_000
): boolean {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) {
    return false;
  }

  entry.count += 1;
  return true;
}
