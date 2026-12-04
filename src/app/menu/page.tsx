"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BellRing,
  CheckCircle2,
  ChefHat,
  Droplets,
  Flame,
  KeyRound,
  LockKeyhole,
  MessageCircle,
  QrCode,
  Receipt,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { DishCard } from "@/components/DishCard";
import { GoogleReviewPrompt } from "@/components/GoogleReviewPrompt";
import { INITIAL_MENU_ITEMS, RESTAURANT_INFO } from "@/data/aamantran";
import {
  DietaryType,
  MenuCategory,
  MenuItem,
  TasteTag,
} from "@/types/restaurant";

const CATEGORIES: Array<"All" | MenuCategory> = [
  "All",
  "Biryani",
  "Tandoori & Kebabs",
  "Curries & Mains",
  "Indo-Chinese",
  "Breads & Soups",
];

const TASTE_FILTERS: Array<"All" | TasteTag> = [
  "All",
  "Popular",
  "Chef's Special",
  "Spicy",
  "Comforting",
];

const TABLE_OPTIONS = Array.from({ length: 12 }, (_, idx) =>
  `T${String(idx + 1).padStart(2, "0")}`
);

function MenuExperienceContent() {
  const searchParams = useSearchParams();
  const rawUrlTable = searchParams.get("table")?.toUpperCase() || "";
  const urlTable = TABLE_OPTIONS.includes(rawUrlTable) ? rawUrlTable : "";
  const urlSig = searchParams.get("sig") || "";
  const urlOpenLink = searchParams.get("link") === "1";
  const urlCategory = searchParams.get("category") as MenuCategory | null;

  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [verifiedTable, setVerifiedTable] = useState<string>("");
  const [linkModalOpen, setLinkModalOpen] = useState<boolean>(false);
  const [candidateTable, setCandidateTable] = useState<string>(
    urlTable || "T05"
  );
  const [tablePinInput, setTablePinInput] = useState<string>("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [verifyingTable, setVerifyingTable] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [dietaryFilter, setDietaryFilter] = useState<"all" | DietaryType>("all");
  const [categoryFilter, setCategoryFilter] = useState<"All" | MenuCategory>(
    urlCategory && CATEGORIES.includes(urlCategory) ? urlCategory : "All"
  );
  const [tasteFilter, setTasteFilter] = useState<"All" | TasteTag>("All");

  const [tray, setTray] = useState<Record<string, number>>({});
  const [trayOpen, setTrayOpen] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [showReviewPrompt, setShowReviewPrompt] = useState(false);

  // Verify signed QR URL or restore existing verified table session
  useEffect(() => {
    let active = true;

    async function syncTableSession() {
      if (urlTable && urlSig) {
        const res = await fetch("/api/table-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tableId: urlTable, sig: urlSig }),
        });
        const data = await res.json();
        if (!active) return;
        if (res.ok && data.verifiedTableId) {
          setVerifiedTable(data.verifiedTableId);
          setLinkModalOpen(false);
          return;
        }
        // Signature rotated/invalid -> prompt for current 4-digit table code
        setCandidateTable(urlTable);
        setLinkModalOpen(true);
        setPinError(
          "This QR token expired or rotated. Enter the current 4-digit code on your table tent card."
        );
        return;
      }

      const sessionRes = await fetch("/api/table-session");
      const sessionData = await sessionRes.json();
      if (!active) return;
      if (sessionData?.verifiedTableId) {
        setVerifiedTable(sessionData.verifiedTableId);
      } else if (urlTable || urlOpenLink) {
        setCandidateTable(urlTable || "T05");
        setLinkModalOpen(true);
      }
    }

    syncTableSession().catch(() => {});
    return () => {
      active = false;
    };
  }, [urlTable, urlSig, urlOpenLink]);

  useEffect(() => {
    fetch("/api/menu")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.items && Array.isArray(data.items)) {
          setMenuItems(data.items);
        }
      })
      .catch(() => {});
  }, []);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (categoryFilter !== "All" && item.category !== categoryFilter) {
        return false;
      }
      if (dietaryFilter !== "all" && item.dietary !== dietaryFilter) {
        return false;
      }
      if (tasteFilter !== "All" && !item.tags.includes(tasteFilter)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [menuItems, categoryFilter, dietaryFilter, tasteFilter, searchQuery]);

  const trayEntries = useMemo(() => {
    return Object.entries(tray)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = menuItems.find((m) => m.id === id);
        return item ? { item, qty } : null;
      })
      .filter((entry): entry is { item: MenuItem; qty: number } => Boolean(entry));
  }, [tray, menuItems]);

  const trayTotalCount = trayEntries.reduce((sum, e) => sum + e.qty, 0);
  const trayTotalPrice = trayEntries.reduce(
    (sum, e) => sum + e.item.price * e.qty,
    0
  );

  function addToTray(item: MenuItem) {
    setTray((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) + 1 }));
    showToast(`Added ${item.name} to your request tray.`);
  }

  function updateQty(id: string, delta: number) {
    setTray((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  }

  function showToast(msg: string) {
    setActionToast(msg);
    setTimeout(() => {
      setActionToast((current) => (current === msg ? null : current));
    }, 4000);
  }

  async function handleVerifyTablePin(e: FormEvent) {
    e.preventDefault();
    setPinError(null);
    setVerifyingTable(true);
    try {
      const res = await fetch("/api/table-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableId: candidateTable,
          tablePin: tablePinInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPinError(
          data.error || "Incorrect 4-digit Table Code. Check your table card."
        );
        return;
      }
      setVerifiedTable(data.verifiedTableId);
      setTablePinInput("");
      setLinkModalOpen(false);
      showToast(`Verified seat at Table ${data.verifiedTableId}!`);
    } catch {
      setPinError("Unable to verify table right now.");
    } finally {
      setVerifyingTable(false);
    }
  }

  async function handleExitTable() {
    await fetch("/api/table-session", { method: "DELETE" });
    setVerifiedTable("");
    showToast("Exited table mode.");
  }

  async function sendTableRequest(
    type: "assistance" | "water" | "bill" | "order",
    details: string,
    items?: { name: string; quantity: number; price: number }[]
  ) {
    if (!verifiedTable) {
      setLinkModalOpen(true);
      showToast("Please verify your table code before sending a table request.");
      return;
    }

    setSubmittingRequest(true);
    try {
      const res = await fetch("/api/assistance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableId: verifiedTable,
          type,
          details,
          items,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 403) {
          setVerifiedTable("");
          setLinkModalOpen(true);
          setPinError(data.error || "Please re-verify your table code.");
        }
        throw new Error(data.error || "Failed");
      }
      showToast(
        `Verified request sent for Table ${verifiedTable}! Staff will assist shortly.`
      );
      if (type === "order") {
        setTray({});
        setTrayOpen(false);
        setShowReviewPrompt(true);
      }
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Could not reach staff desk. Please call 077622 24883."
      );
    } finally {
      setSubmittingRequest(false);
    }
  }

  const whatsappOrderText = useMemo(() => {
    const lines = trayEntries.map(
      ({ item, qty }) => `• ${item.name} x${qty} (₹${item.price * qty})`
    );
    const header = verifiedTable
      ? `Namaste Aamantran! Order request from Table ${verifiedTable}:`
      : "Namaste Aamantran! I would like to order:";
    return `${header}\n${lines.join("\n")}\nEstimated Total: ₹${trayTotalPrice}`;
  }, [trayEntries, verifiedTable, trayTotalPrice]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Toast Notification */}
      {actionToast && (
        <div className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1C1917] px-4 py-2.5 text-xs font-semibold text-white shadow-xl md:bottom-6">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{actionToast}</span>
        </div>
      )}

      {/* ============================================================
          VERIFIED TABLE QR BANNER OR TABLE VERIFICATION PROMPT
      ============================================================ */}
      {verifiedTable ? (
        <div className="mb-8 rounded-3xl border border-[#FED7AA] bg-gradient-to-r from-[#FFF7ED] to-[#FFFBF5] p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F97316] text-white shadow-sm">
                <QrCode className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    <ShieldCheck className="h-3 w-3 text-emerald-400" />
                    Verified Table: {verifiedTable}
                  </span>
                  <button
                    type="button"
                    onClick={handleExitTable}
                    className="rounded-full border border-[#E7DEC8] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#57534E] hover:text-[#1C1917]"
                  >
                    Exit Table
                  </button>
                </div>
                <h2 className="mt-1 text-lg font-extrabold text-[#1C1917]">
                  Welcome to Aamantran, Table {verifiedTable}
                </h2>
                <p className="text-xs text-[#57534E]">
                  Your seat is verified against prank orders. Tap below for
                  instant service or send your dish tray.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
              <button
                type="button"
                disabled={submittingRequest}
                onClick={() =>
                  sendTableRequest("water", "Guest requested drinking water")
                }
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#E7DEC8] bg-white px-3 py-2 text-xs font-semibold text-[#1C1917] transition hover:border-[#F97316]"
              >
                <Droplets className="h-3.5 w-3.5 text-sky-600" />
                Water
              </button>
              <button
                type="button"
                disabled={submittingRequest}
                onClick={() =>
                  sendTableRequest(
                    "assistance",
                    "Guest requested table staff assistance"
                  )
                }
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#E7DEC8] bg-white px-3 py-2 text-xs font-semibold text-[#1C1917] transition hover:border-[#F97316]"
              >
                <BellRing className="h-3.5 w-3.5 text-[#F97316]" />
                Waiter
              </button>
              <button
                type="button"
                disabled={submittingRequest}
                onClick={() =>
                  sendTableRequest("bill", "Guest requested the table bill")
                }
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#1C1917] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
              >
                <Receipt className="h-3.5 w-3.5" />
                Bill
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-8 flex flex-col justify-between gap-3 rounded-2xl border border-[#EFE7DA] bg-white px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              Smart Digital Menu · Zero Login Required
            </p>
            <h1 className="text-2xl font-extrabold text-[#1C1917] sm:text-3xl">
              Discover Aamantran&apos;s Kitchen
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setLinkModalOpen(true)}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-4 py-2 text-xs font-bold text-[#EA580C] transition hover:bg-[#FFEDD5]"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Seated? Verify My Table
          </button>
        </div>
      )}

      {/* ============================================================
          SEARCH + DIETARY + MOOD DISCOVERY CONTROLS
      ============================================================ */}
      <div className="rounded-3xl border border-[#EFE7DA] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Biryani, Chicken Chaap, Chilly Fish, Paneer..."
              className="w-full rounded-full border border-[#E7DEC8] bg-[#FFFBF5] py-2.5 pl-10 pr-4 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#F97316] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-[#E7DEC8] bg-[#FFFBF5] p-1">
            {(
              [
                { key: "all", label: "All" },
                { key: "veg", label: "Veg" },
                { key: "non-veg", label: "Non-Veg" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setDietaryFilter(opt.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  dietaryFilter === opt.key
                    ? "bg-[#1C1917] text-white"
                    : "text-[#57534E] hover:text-[#1C1917]"
                }`}
              >
                {opt.key === "veg" && (
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                )}
                {opt.key === "non-veg" && (
                  <span className="h-2 w-2 rounded-full bg-rose-600" />
                )}
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="no-scrollbar mt-4 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[38px] shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                categoryFilter === cat
                  ? "bg-[#F97316] text-white shadow-sm"
                  : "border border-[#E7DEC8] bg-[#FFFBF5] text-[#44403C] hover:border-[#F97316]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="no-scrollbar mt-3 flex flex-nowrap items-center gap-2 overflow-x-auto border-t border-[#F5EFE6] pt-3 sm:flex-wrap">
          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
            Mood:
          </span>
          {TASTE_FILTERS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTasteFilter(tag)}
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                tasteFilter === tag
                  ? "bg-[#1C1917] text-white"
                  : "bg-[#F7F1E8] text-[#44403C] hover:bg-[#EFE5D5]"
              }`}
            >
              {tag === "Spicy" && <Flame className="h-3 w-3 text-[#F97316]" />}
              {tag === "Chef's Special" && (
                <Sparkles className="h-3 w-3 text-[#F97316]" />
              )}
              {tag}
            </button>
          ))}
        </div>

        <p className="mt-3 rounded-xl bg-[#FFFBF5] px-3 py-2 text-[11px] text-[#57534E]">
          <strong className="text-[#EA580C]">Anti-Fake-Order Shield:</strong>{" "}
          Table orders require scanning your physical table&apos;s signed QR
          or entering the 4-digit code printed on your table stand.
        </p>
      </div>

      {/* Post-Order Google Review & Photo Prompt */}
      {showReviewPrompt && (
        <div className="mt-8">
          <GoogleReviewPrompt
            contextLabel="Order Request Sent to Kitchen!"
            onDismiss={() => setShowReviewPrompt(false)}
          />
        </div>
      )}

      {/* Funny Chef Lab Callout */}
      <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#FED7AA] bg-gradient-to-r from-[#FFF7ED] to-[#FFFBF5] px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F97316] text-white">
            <ChefHat className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-extrabold text-[#1C1917]">
              Want something 100% unique? Play Chef&apos;s Secret Lab!
            </p>
            <p className="text-[11px] text-[#57534E]">
              Tell Ustad Ji your mood &amp; toppings — separate custom dish
              charges apply.
            </p>
          </div>
        </div>
        <Link
          href="/kitchen-lab"
          className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-full bg-[#1C1917] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#EA580C]"
        >
          Open Chef Lab →
        </Link>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-[#78716C]">
        <p>
          Showing <strong className="text-[#1C1917]">{filteredItems.length}</strong>{" "}
          dishes
          {categoryFilter !== "All" ? ` in ${categoryFilter}` : ""}
        </p>
        {(searchQuery ||
          dietaryFilter !== "all" ||
          categoryFilter !== "All" ||
          tasteFilter !== "All") && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setDietaryFilter("all");
              setCategoryFilter("All");
              setTasteFilter("All");
            }}
            className="font-semibold text-[#EA580C] hover:underline"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Menu Grid */}
      {filteredItems.length > 0 ? (
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <DishCard
              key={item.id}
              item={item}
              onAddToTray={addToTray}
              quantityInTray={tray[item.id] ?? 0}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-[#E7DEC8] bg-white p-12 text-center">
          <p className="text-base font-bold text-[#1C1917]">
            No dishes match those filters
          </p>
          <p className="mt-1 text-xs text-[#78716C]">
            Try clearing your search or switching between Veg and Non-Veg.
          </p>
        </div>
      )}

      {/* Floating Request Tray Button */}
      {trayTotalCount > 0 && (
        <button
          type="button"
          onClick={() => setTrayOpen(true)}
          className="fixed bottom-20 right-4 z-40 inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[#1C1917] px-5 py-3 text-xs font-bold text-white shadow-2xl transition hover:bg-[#EA580C] md:bottom-5 md:right-5"
        >
          <ShoppingBag className="h-4 w-4 text-[#F97316]" />
          <span>
            Request Tray ({trayTotalCount}) · ₹{trayTotalPrice}
          </span>
        </button>
      )}

      {/* Slide-over Tray Drawer */}
      {trayOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col bg-[#FFFBF5] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFE7DA] pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#1C1917]">
                  {verifiedTable
                    ? `Table ${verifiedTable} Request Tray`
                    : "Order & Enquiry Tray"}
                </h3>
                <p className="text-xs text-[#78716C]">
                  {verifiedTable
                    ? "Send directly to your verified table or via WhatsApp."
                    : "Verify your table code to order dine-in, or send via WhatsApp."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTrayOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DEC8] bg-white text-[#1C1917]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto py-4">
              {trayEntries.map(({ item, qty }) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-2xl border border-[#EFE7DA] bg-white p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-[#1C1917]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#78716C]">
                      ₹{item.price} × {qty} = ₹{item.price * qty}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E7DEC8] text-sm font-bold"
                    >
                      −
                    </button>
                    <span className="w-4 text-center text-xs font-bold">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E7DEC8] text-sm font-bold"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => updateQty(item.id, -qty)}
                      className="ml-1 text-[#A8A29E] hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#EFE7DA] pt-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#57534E]">
                  Estimated Subtotal
                </span>
                <span className="text-xl font-extrabold text-[#1C1917]">
                  ₹{trayTotalPrice}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {verifiedTable ? (
                  <button
                    type="button"
                    disabled={submittingRequest}
                    onClick={() =>
                      sendTableRequest(
                        "order",
                        `Order request (${trayTotalCount} items, ₹${trayTotalPrice})`,
                        trayEntries.map(({ item, qty }) => ({
                          name: item.name,
                          quantity: qty,
                          price: item.price,
                        }))
                      )
                    }
                    className="w-full rounded-full bg-[#F97316] py-3 text-xs font-bold text-white shadow transition hover:bg-[#EA580C]"
                  >
                    Send Order Request for Table {verifiedTable}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setTrayOpen(false);
                      setLinkModalOpen(true);
                    }}
                    className="w-full rounded-full bg-[#F97316] py-3 text-xs font-bold text-white shadow transition hover:bg-[#EA580C]"
                  >
                    Verify My Table Code to Order Dine-In
                  </button>
                )}

                <a
                  href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
                    whatsappOrderText
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setTrayOpen(false);
                    setShowReviewPrompt(true);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1C1917] py-3 text-xs font-bold text-white transition hover:bg-[#292524]"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400" />
                  Send Order via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table Verification Modal (Prevents prank orders from other tables) */}
      {linkModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Verify Table Code"
        >
          <div className="relative w-full max-w-md rounded-3xl border border-[#EFE7DA] bg-[#FFFBF5] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setLinkModalOpen(false);
                setPinError(null);
              }}
              aria-label="Close table verification"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DEC8] bg-white text-[#1C1917]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#EA580C]">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <h3 className="font-editorial text-center text-2xl font-bold text-[#1C1917]">
              Verify Your Dining Table
            </h3>
            <p className="mt-1.5 text-center text-xs leading-relaxed text-[#57534E]">
              To ensure nobody places a fake order on another guest&apos;s
              table, scan the signed QR on your table stand or enter the{" "}
              <strong>4-digit Table Code</strong> printed on your card.
            </p>

            <form onSubmit={handleVerifyTablePin} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#1C1917]">
                  Select Your Table
                </label>
                <select
                  value={candidateTable}
                  onChange={(e) => setCandidateTable(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#E7DEC8] bg-white px-3.5 py-2 text-sm font-semibold"
                >
                  {TABLE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      Table {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#1C1917]">
                  4-Digit Table Code (printed on your table card)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  value={tablePinInput}
                  onChange={(e) =>
                    setTablePinInput(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="e.g., 4-digit code on table stand"
                  className="min-h-[44px] w-full rounded-xl border border-[#E7DEC8] bg-white px-3.5 py-2 text-center font-mono text-base font-bold tracking-[0.35em] focus:border-[#F97316] focus:outline-none"
                />
              </div>

              {pinError && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                disabled={verifyingTable || tablePinInput.length < 4}
                className="min-h-[46px] w-full rounded-full bg-[#F97316] py-3 text-xs font-bold text-white shadow transition hover:bg-[#EA580C] disabled:opacity-60"
              >
                {verifyingTable ? "Verifying Table..." : "Verify & Link Table"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#78716C]">
          Loading Aamantran Digital Menu…
        </div>
      }
    >
      <MenuExperienceContent />
    </Suspense>
  );
}
