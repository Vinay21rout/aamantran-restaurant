"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  BookOpen,
  CalendarCheck,
  Check,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Lock,
  LogOut,
  Plus,
  Printer,
  QrCode,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Utensils,
  X,
} from "lucide-react";
import { QrCodeCanvas } from "@/components/QrCodeCanvas";
import { ReceiptMakerPanel } from "@/components/ReceiptMakerPanel";
import { StaffHinglishGuide } from "@/components/StaffHinglishGuide";
import {
  BookingRequest,
  DietaryType,
  MenuCategory,
  MenuItem,
  RestaurantTable,
  TableAssistanceRequest,
  TableStatus,
} from "@/types/restaurant";

type AdminTab = "bookings" | "tables" | "menu" | "qr" | "receipt" | "guide";

const TAB_HINGLISH_TIPS: Record<Exclude<AdminTab, "guide">, string> = {
  bookings:
    "Hinglish Tip: Nayi request ko table number (jaise T05) dekar 'Approve' dabayein — guest ko /book par turant Confirmed dikhega.",
  tables:
    "Hinglish Tip: QR scan se aayi Water/Waiter/Bill/Chef Lab alerts attend karke 'Mark Attended' dabayein aur 'Create Bill' se turant receipt banayein.",
  menu:
    "Hinglish Tip: Dish khatam hone par 'In Stock' se 'Sold Out' karein ya naya ₹ rate likh kar 'Save' dabayein.",
  qr:
    "Hinglish Tip: Apna live website URL check karke 'Print All 12 Table Tent Cards' dabayein aur har table par lagayein.",
  receipt:
    "Hinglish Tip: Live Table order load karein ya custom items jodein, discount/GST lagayein aur Print ya WhatsApp par e-Receipt bhejein.",
};

export default function PrivateStaffPortalPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  // Credentials remain blank & hidden — provided privately to restaurant management
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("bookings");
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [requests, setRequests] = useState<TableAssistanceRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const [tableChoices, setTableChoices] = useState<Record<string, string>>({});
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const [newDishOpen, setNewDishOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<MenuCategory>("Biryani");
  const [newDietary, setNewDietary] = useState<DietaryType>("non-veg");
  const [newPrice, setNewPrice] = useState("320");
  const [newDescription, setNewDescription] = useState("");

  const [qrBaseUrl, setQrBaseUrl] = useState("https://aamantran.in");
  const [preloadedOrderForReceipt, setPreloadedOrderForReceipt] =
    useState<TableAssistanceRequest | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (typeof window !== "undefined") {
      const origin = window.location.origin;
      Promise.resolve().then(() => {
        if (active) setQrBaseUrl(origin);
      });
    }

    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setAuthenticated(Boolean(data?.authenticated));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const fetchDashboardData = useCallback(async () => {
    const [bkRes, tblRes, menuRes, reqRes] = await Promise.all([
      fetch("/api/bookings"),
      fetch("/api/tables"),
      fetch("/api/menu"),
      fetch("/api/assistance"),
    ]);

    if (bkRes.status === 401 || reqRes.status === 401) {
      setAuthenticated(false);
      return;
    }

    const [bkData, tblData, menuData, reqData] = await Promise.all([
      bkRes.json(),
      tblRes.json(),
      menuRes.json(),
      reqRes.json(),
    ]);

    if (bkData.bookings) setBookings(bkData.bookings);
    if (tblData.tables) setTables(tblData.tables);
    if (menuData.items) {
      setMenuItems(menuData.items);
      const drafts: Record<string, string> = {};
      menuData.items.forEach((m: MenuItem) => {
        drafts[m.id] = String(m.price);
      });
      setPriceDrafts(drafts);
    }
    if (reqData.requests) setRequests(reqData.requests);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      await fetchDashboardData();
    } catch {
      showToast("Error syncing dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    Promise.all([
      fetch("/api/bookings"),
      fetch("/api/tables"),
      fetch("/api/menu"),
      fetch("/api/assistance"),
    ])
      .then(async ([bkRes, tblRes, menuRes, reqRes]) => {
        if (!active) return;
        if (bkRes.status === 401 || reqRes.status === 401) {
          setAuthenticated(false);
          return;
        }
        const [bkData, tblData, menuData, reqData] = await Promise.all([
          bkRes.json(),
          tblRes.json(),
          menuRes.json(),
          reqRes.json(),
        ]);
        if (!active) return;
        if (bkData.bookings) setBookings(bkData.bookings);
        if (tblData.tables) setTables(tblData.tables);
        if (menuData.items) {
          setMenuItems(menuData.items);
          const drafts: Record<string, string> = {};
          menuData.items.forEach((m: MenuItem) => {
            drafts[m.id] = String(m.price);
          });
          setPriceDrafts(drafts);
        }
        if (reqData.requests) setRequests(reqData.requests);
      })
      .catch(() => {
        if (active) showToast("Error syncing dashboard data.");
      });
    return () => {
      active = false;
    };
  }, [authenticated]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setSigningIn(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Sign-in failed.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setSigningIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setEmail("");
    setPassword("");
    setAuthenticated(false);
  }

  async function handleBookingDecision(
    booking: BookingRequest,
    status: "confirmed" | "declined"
  ) {
    const assignedTable =
      status === "confirmed"
        ? tableChoices[booking.id] || booking.assignedTable || "T05"
        : undefined;

    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: booking.id, status, assignedTable }),
    });
    if (res.ok) {
      showToast(
        status === "confirmed"
          ? `Confirmed ${booking.referenceCode} → ${assignedTable}`
          : `Declined ${booking.referenceCode}`
      );
      loadAllData();
    } else if (res.status === 401) {
      setAuthenticated(false);
    }
  }

  async function handleTableStatusChange(id: string, status: TableStatus) {
    const res = await fetch("/api/tables", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showToast(`Table ${id} marked ${status}`);
      loadAllData();
    } else if (res.status === 401) {
      setAuthenticated(false);
    }
  }

  async function handleRotateTableCode(id: string) {
    const res = await fetch("/api/tables", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "rotate" }),
    });
    if (res.ok) {
      const data = await res.json();
      showToast(
        `Rotated Table ${id} security! New Code: ${data.table?.tablePin || ""}`
      );
      loadAllData();
    } else if (res.status === 401) {
      setAuthenticated(false);
    }
  }

  async function handleResolveRequest(id: string) {
    const res = await fetch("/api/assistance", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      showToast("Table request marked resolved");
      loadAllData();
    } else if (res.status === 401) {
      setAuthenticated(false);
    }
  }

  async function handleToggleAvailability(item: MenuItem) {
    const res = await fetch("/api/menu", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, available: !item.available }),
    });
    if (res.ok) {
      showToast(
        `${item.name} is now ${!item.available ? "Available" : "Sold Out"}`
      );
      loadAllData();
    } else if (res.status === 401) {
      setAuthenticated(false);
    }
  }

  async function handleSavePrice(item: MenuItem) {
    const parsed = Number(priceDrafts[item.id]);
    if (Number.isNaN(parsed) || parsed < 20) {
      showToast("Enter a valid price (₹20+)");
      return;
    }
    const res = await fetch("/api/menu", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, price: parsed }),
    });
    if (res.ok) {
      showToast(`Updated ${item.name} to ₹${parsed}`);
      loadAllData();
    } else if (res.status === 401) {
      setAuthenticated(false);
    }
  }

  async function handleAddDish(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        category: newCategory,
        dietary: newDietary,
        price: Number(newPrice),
        description: newDescription,
        image:
          newCategory === "Biryani"
            ? "/images/hero-biryani.jpg"
            : newDietary === "veg"
              ? "/images/dish-paneer-tikka.jpg"
              : "/images/dish-chicken-chaap.jpg",
      }),
    });
    if (res.ok) {
      showToast(`Added ${newName} to live menu!`);
      setNewDishOpen(false);
      setNewName("");
      setNewDescription("");
      loadAllData();
    } else if (res.status === 401) {
      setAuthenticated(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-[#78716C]">
        Verifying staff desk session…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
        <div className="rounded-3xl border border-[#EFE7DA] bg-white p-6 shadow-sm sm:p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#EA580C]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-editorial text-center text-3xl font-bold text-[#1C1917]">
            Aamantran Staff Desk
          </h1>
          <p className="mt-1.5 text-center text-xs leading-relaxed text-[#78716C]">
            Authorized restaurant staff only. Sign in with your private desk
            credentials.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#1C1917]">
                Staff Email
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                placeholder="Enter staff email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#1C1917]">
                Passcode
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter staff passcode"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="min-h-[46px] w-full rounded-full bg-[#1C1917] py-3 text-xs font-bold text-white transition hover:bg-[#EA580C] disabled:opacity-60"
            >
              {signingIn ? "Verifying..." : "Sign In to Staff Desk"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const openRequestsCount = requests.filter((r) => r.status === "open").length;
  const availableTablesCount = tables.filter(
    (t) => t.status === "available"
  ).length;
  const inStockCount = menuItems.filter((m) => m.available).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {toast && (
        <div className="no-print fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1C1917] px-4 py-2.5 text-xs font-semibold text-white shadow-xl md:bottom-6">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private Staff Desk · आमंत्रण सेवा
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#1C1917] sm:text-4xl">
            Aamantran Operations &amp; Staff Guide
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("guide")}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-3.5 py-2 text-xs font-bold text-[#EA580C] hover:bg-[#FFEDD5]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Hinglish Guide
          </button>
          <button
            type="button"
            onClick={loadAllData}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E7DEC8] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1917] hover:border-[#F97316]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Sync
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-semibold text-white hover:bg-[#292524]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="no-print mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EFE7DA] bg-white p-4">
          <p className="text-[11px] font-medium text-[#78716C] sm:text-xs">
            Pending Bookings
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#EA580C]">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE7DA] bg-white p-4">
          <p className="text-[11px] font-medium text-[#78716C] sm:text-xs">
            Live QR Requests
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#1C1917]">
            {openRequestsCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE7DA] bg-white p-4">
          <p className="text-[11px] font-medium text-[#78716C] sm:text-xs">
            Tables Free Now
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">
            {availableTablesCount} / {tables.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE7DA] bg-white p-4">
          <p className="text-[11px] font-medium text-[#78716C] sm:text-xs">
            Dishes In Stock
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#1C1917]">
            {inStockCount} / {menuItems.length}
          </p>
        </div>
      </div>

      {/* Horizontally Scrollable Mobile-First Tabs */}
      <div className="no-print no-scrollbar mt-7 flex flex-nowrap gap-2 overflow-x-auto border-b border-[#EFE7DA] pb-4 sm:flex-wrap">
        {(
          [
            {
              id: "bookings",
              label: `Bookings (${bookings.length})`,
              icon: CalendarCheck,
            },
            {
              id: "tables",
              label: `Tables & QR (${openRequestsCount})`,
              icon: BellRing,
            },
            { id: "menu", label: "Menu & Pricing", icon: Utensils },
            { id: "receipt", label: "Receipt Maker", icon: Receipt },
            { id: "qr", label: "QR Studio & Print", icon: QrCode },
            { id: "guide", label: "Staff Guide (Hinglish)", icon: BookOpen },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#1C1917] text-white"
                  : tab.id === "guide"
                    ? "border border-[#FED7AA] bg-[#FFF7ED] text-[#EA580C] hover:bg-[#FFEDD5]"
                    : "border border-[#E7DEC8] bg-white text-[#44403C] hover:border-[#F97316]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Hinglish Quick Tip Strip */}
      {activeTab !== "guide" && (
        <div className="no-print mt-4 flex flex-col justify-between gap-2 rounded-2xl border border-[#EFE7DA] bg-[#FFF7ED]/60 px-4 py-3 sm:flex-row sm:items-center">
          <p className="flex items-start gap-2 text-xs text-[#44403C]">
            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
            <span>{TAB_HINGLISH_TIPS[activeTab]}</span>
          </p>
          <button
            type="button"
            onClick={() => setActiveTab("guide")}
            className="shrink-0 self-start text-xs font-bold text-[#EA580C] hover:underline sm:self-center"
          >
            Pura Hinglish Guide Padhein →
          </button>
        </div>
      )}

      {/* TAB 1: BOOKINGS */}
      {activeTab === "bookings" && (
        <div className="mt-6 space-y-4">
          {bookings.map((bk) => (
            <div
              key={bk.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EFE7DA] bg-white p-5 md:flex-row md:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#EA580C]">
                    {bk.referenceCode}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                      bk.status === "confirmed"
                        ? "bg-emerald-100 text-emerald-800"
                        : bk.status === "declined"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {bk.status}
                  </span>
                  {bk.assignedTable && (
                    <span className="rounded-full bg-[#1C1917] px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {bk.assignedTable}
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-base font-extrabold text-[#1C1917]">
                  {bk.guestName} · {bk.guests} Guests
                </h3>
                <p className="text-xs text-[#57534E]">
                  {bk.date} at {bk.timeSlot} · {bk.seatingPreference} · 📞{" "}
                  {bk.phone}
                </p>
                {bk.notes && (
                  <p className="mt-1 text-xs italic text-[#78716C]">
                    Note: &ldquo;{bk.notes}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Assign table for ${bk.referenceCode}`}
                  value={tableChoices[bk.id] || bk.assignedTable || "T05"}
                  onChange={(e) =>
                    setTableChoices((prev) => ({
                      ...prev,
                      [bk.id]: e.target.value,
                    }))
                  }
                  className="min-h-[40px] rounded-full border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs font-semibold"
                >
                  {tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id} ({t.seats}s)
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleBookingDecision(bk, "confirmed")}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleBookingDecision(bk, "declined")}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <X className="h-3.5 w-3.5" />
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: TABLES & LIVE QR REQUESTS */}
      {activeTab === "tables" && (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <h2 className="text-lg font-extrabold text-[#1C1917]">
              Incoming QR &amp; Chef Lab Requests
            </h2>
            {requests.map((req) => (
              <div
                key={req.id}
                className={`rounded-2xl border p-4 ${
                  req.status === "open"
                    ? "border-[#FED7AA] bg-[#FFF7ED]"
                    : "border-[#EFE7DA] bg-white opacity-70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#1C1917] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {req.tableId} · {req.type.toUpperCase()}
                  </span>
                  <span className="text-[11px] font-semibold uppercase text-[#78716C]">
                    {req.status}
                  </span>
                </div>
                <p className="mt-2 text-xs font-medium text-[#1C1917]">
                  {req.details}
                </p>
                {req.items && req.items.length > 0 && (
                  <ul className="mt-2 space-y-0.5 text-[11px] text-[#57534E]">
                    {req.items.map((it, idx) => (
                      <li key={idx}>
                        • {it.name} ×{it.quantity} (₹{it.price * it.quantity})
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {req.status === "open" && (
                    <button
                      type="button"
                      onClick={() => handleResolveRequest(req.id)}
                      className="min-h-[38px] rounded-full bg-[#1C1917] px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-[#EA580C]"
                    >
                      Mark Attended
                    </button>
                  )}
                  {req.items && req.items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreloadedOrderForReceipt(req);
                        setActiveTab("receipt");
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#FED7AA] bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#EA580C] hover:bg-[#FFF7ED]"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      Create Bill →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <h2 className="mb-3 text-lg font-extrabold text-[#1C1917]">
              Floor Table Status (T01 – T12)
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {tables.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-[#EFE7DA] bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#1C1917]">
                      {t.id}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                        t.status === "available"
                          ? "bg-emerald-100 text-emerald-800"
                          : t.status === "occupied"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#78716C]">
                    {t.seats} Seats · {t.zone}
                  </p>
                  <div className="mt-2 flex items-center justify-between rounded-xl bg-[#FFFBF5] px-2.5 py-1.5 text-[11px]">
                    <span className="font-mono font-bold text-[#EA580C]">
                      Code: {t.tablePin || "----"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRotateTableCode(t.id)}
                      title="Invalidate old QR & generate new 4-digit table code"
                      className="inline-flex items-center gap-1 font-semibold text-[#57534E] hover:text-[#1C1917]"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Rotate
                    </button>
                  </div>
                  <div className="mt-2.5 flex gap-1">
                    {(["available", "occupied", "reserved"] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleTableStatusChange(t.id, st)}
                          className={`min-h-[34px] flex-1 rounded-lg py-1 text-[10px] font-semibold capitalize transition ${
                            t.status === st
                              ? "bg-[#1C1917] text-white"
                              : "bg-[#F7F1E8] text-[#57534E] hover:bg-[#EFE5D5]"
                          }`}
                        >
                          {st.slice(0, 5)}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MENU & PRICING */}
      {activeTab === "menu" && (
        <div className="mt-6">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-[#57534E]">
              Toggle availability or update pricing — changes update{" "}
              <Link href="/menu" className="font-bold text-[#EA580C] underline">
                /menu
              </Link>{" "}
              immediately.
            </p>
            <button
              type="button"
              onClick={() => setNewDishOpen((prev) => !prev)}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#F97316] px-4 py-2 text-xs font-bold text-white hover:bg-[#EA580C]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Seasonal Dish
            </button>
          </div>

          {newDishOpen && (
            <form
              onSubmit={handleAddDish}
              className="mb-6 grid gap-3 rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] p-5 sm:grid-cols-2"
            >
              <input
                required
                placeholder="Dish Name (e.g., Kashmiri Mutton Rogan Josh)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[#E7DEC8] bg-white px-3.5 py-2 text-xs"
              />
              <div className="flex flex-wrap gap-2">
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as MenuCategory)
                  }
                  className="min-h-[42px] flex-1 rounded-xl border border-[#E7DEC8] bg-white px-3 py-2 text-xs"
                >
                  <option value="Biryani">Biryani</option>
                  <option value="Tandoori & Kebabs">Tandoori &amp; Kebabs</option>
                  <option value="Curries & Mains">Curries &amp; Mains</option>
                  <option value="Indo-Chinese">Indo-Chinese</option>
                  <option value="Breads & Soups">Breads &amp; Soups</option>
                </select>
                <select
                  value={newDietary}
                  onChange={(e) =>
                    setNewDietary(e.target.value as DietaryType)
                  }
                  className="min-h-[42px] rounded-xl border border-[#E7DEC8] bg-white px-3 py-2 text-xs"
                >
                  <option value="non-veg">Non-Veg</option>
                  <option value="veg">Veg</option>
                </select>
                <input
                  type="number"
                  min={20}
                  required
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="min-h-[42px] w-24 rounded-xl border border-[#E7DEC8] bg-white px-3 py-2 text-xs"
                  placeholder="₹ Price"
                />
              </div>
              <input
                placeholder="Short description..."
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[#E7DEC8] bg-white px-3.5 py-2 text-xs sm:col-span-2"
              />
              <div className="flex gap-2 sm:col-span-2">
                <button
                  type="submit"
                  className="min-h-[40px] rounded-full bg-[#1C1917] px-5 py-2 text-xs font-bold text-white"
                >
                  Save to Live Menu
                </button>
                <button
                  type="button"
                  onClick={() => setNewDishOpen(false)}
                  className="min-h-[40px] rounded-full border border-[#E7DEC8] bg-white px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EFE7DA] bg-white p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        item.dietary === "veg"
                          ? "bg-emerald-600"
                          : "bg-rose-700"
                      }`}
                    />
                    <span className="text-sm font-bold text-[#1C1917]">
                      {item.name}
                    </span>
                    <span className="text-[11px] text-[#78716C]">
                      ({item.category})
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-[#78716C]">₹</span>
                    <input
                      type="number"
                      aria-label={`Price for ${item.name}`}
                      value={priceDrafts[item.id] ?? String(item.price)}
                      onChange={(e) =>
                        setPriceDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      className="min-h-[38px] w-20 rounded-lg border border-[#E7DEC8] bg-[#FFFBF5] px-2 py-1 text-xs font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => handleSavePrice(item)}
                      className="min-h-[38px] rounded-lg bg-[#F7F1E8] px-3 py-1 text-[11px] font-semibold text-[#1C1917] hover:bg-[#EFE5D5]"
                    >
                      Save
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(item)}
                    className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${
                      item.available
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-stone-200 text-stone-700 hover:bg-stone-300"
                    }`}
                  >
                    {item.available ? "In Stock" : "Sold Out"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: QR STUDIO + PRINT */}
      {activeTab === "qr" && (
        <div className="mt-6">
          <div className="no-print mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#EFE7DA] bg-white p-5 sm:flex-row sm:items-center">
            <div className="flex-1">
              <label className="block text-xs font-bold text-[#1C1917]">
                QR Target Base URL (defaults to current host; change to{" "}
                <span className="font-mono">https://aamantran.in</span> before
                printing)
              </label>
              <input
                type="url"
                value={qrBaseUrl}
                onChange={(e) => setQrBaseUrl(e.target.value.replace(/\/$/, ""))}
                className="mt-1.5 min-h-[42px] w-full max-w-md rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3.5 py-2 font-mono text-xs"
              />
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-[#EA580C]"
            >
              <Printer className="h-4 w-4" />
              Print All 12 Table Tent Cards
            </button>
          </div>

          <div className="print-only-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tables.map((t) => {
              const signedPath = `/menu?table=${t.id}${
                t.qrSig ? `&sig=${encodeURIComponent(t.qrSig)}` : ""
              }`;
              const targetUrl = `${qrBaseUrl}${signedPath}`;
              return (
                <div
                  key={t.id}
                  className="print-card flex flex-col items-center rounded-3xl border border-[#EFE7DA] bg-white p-6 text-center shadow-sm"
                >
                  <span className="rounded-full bg-[#F97316] px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">
                    Aamantran · आमंत्रण
                  </span>
                  <h3 className="font-editorial mt-2 text-2xl font-bold text-[#1C1917]">
                    {t.label}
                  </h3>
                  <p className="text-[11px] text-[#78716C]">
                    {t.zone} · {t.seats} Seater
                  </p>

                  <div className="my-4">
                    <QrCodeCanvas
                      value={targetUrl}
                      tableId={t.id}
                      size={150}
                      showDownload
                    />
                  </div>

                  <p className="text-xs font-semibold text-[#1C1917]">
                    Scan Signed QR for Digital Menu &amp; Service
                  </p>
                  {t.tablePin && (
                    <p className="mt-1.5 rounded-full bg-[#FFF7ED] px-3 py-0.5 font-mono text-xs font-extrabold text-[#EA580C]">
                      Table Code: {t.tablePin}
                    </p>
                  )}

                  <Link
                    href={signedPath}
                    className="no-print mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#EA580C] hover:underline"
                  >
                    Open Signed Table View
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: RECEIPT MAKER */}
      {activeTab === "receipt" && (
        <ReceiptMakerPanel
          menuItems={menuItems}
          tables={tables}
          requests={requests}
          preloadedRequest={preloadedOrderForReceipt}
          onClearPreload={() => setPreloadedOrderForReceipt(null)}
        />
      )}

      {/* TAB 6: ELEGANT HINGLISH STAFF GUIDE */}
      {activeTab === "guide" && (
        <StaffHinglishGuide onJumpToTab={(tab) => setActiveTab(tab)} />
      )}
    </div>
  );
}
