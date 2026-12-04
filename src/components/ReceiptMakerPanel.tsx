"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  MessageCircle,
  Plus,
  Printer,
  Receipt,
  RotateCcw,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { QrCodeCanvas } from "@/components/QrCodeCanvas";
import { GOOGLE_REVIEW_LINKS } from "@/config/site";
import { RESTAURANT_INFO } from "@/data/aamantran";
import {
  MenuItem,
  RestaurantTable,
  TableAssistanceRequest,
} from "@/types/restaurant";

export interface ReceiptLineItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  note?: string;
}

type ReceiptStyle = "editorial" | "thermal" | "royal";
type OrderMode = "Dine-In" | "Drive-Through" | "Takeaway" | "Delivery" | "Event";
type DiscountType = "none" | "percent" | "flat";
type PaymentMethod = "UPI" | "Cash" | "Card" | "Split" | "Pending";

interface ReceiptMakerPanelProps {
  menuItems: MenuItem[];
  tables: RestaurantTable[];
  requests: TableAssistanceRequest[];
  preloadedRequest?: TableAssistanceRequest | null;
  onClearPreload?: () => void;
}

const DEFAULT_LINES: ReceiptLineItem[] = [
  {
    id: "line-1",
    name: "Hyderabadi Chicken Dum Biryani",
    quantity: 1,
    price: 320,
  },
  {
    id: "line-2",
    name: "Chicken Chaap with 2 Lachha Paratha",
    quantity: 1,
    price: 360,
  },
];

export function ReceiptMakerPanel({
  menuItems,
  tables,
  requests,
  preloadedRequest,
  onClearPreload,
}: ReceiptMakerPanelProps) {
  const [receiptStyle, setReceiptStyle] = useState<ReceiptStyle>("editorial");
  const [billNumber, setBillNumber] = useState("AAM-2026-104");
  const [billDate, setBillDate] = useState("04 Dec 2026, 08:30 PM");
  const [orderMode, setOrderMode] = useState<OrderMode>("Dine-In");
  const [tableId, setTableId] = useState("T05");
  const [guestName, setGuestName] = useState("Valued Guest");
  const [guestPhone, setGuestPhone] = useState("");
  const [captainName, setCaptainName] = useState("Aamantran Desk");

  const [lines, setLines] = useState<ReceiptLineItem[]>(DEFAULT_LINES);
  const [selectedMenuId, setSelectedMenuId] = useState<string>(
    menuItems[0]?.id || ""
  );

  // Flexible taxes, discounts & extra charges
  const [discountType, setDiscountType] = useState<DiscountType>("none");
  const [discountValue, setDiscountValue] = useState<string>("10");
  const [discountLabel, setDiscountLabel] = useState("Family Discount");

  const [taxRate, setTaxRate] = useState<number>(5);
  const [gstin, setGstin] = useState("");
  const [extraChargeLabel, setExtraChargeLabel] = useState("Packaging / Extra");
  const [extraChargeAmount, setExtraChargeAmount] = useState<string>("0");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [showPaidStamp, setShowPaidStamp] = useState(true);
  const [includeReviewQr, setIncludeReviewQr] = useState(true);
  const [footerNote, setFooterNote] = useState(
    "Dhanyavaad! Aamantran mein padharne ke liye shukriya — Phir milenge!"
  );

  const [copied, setCopied] = useState(false);

  // Update timestamp once mounted on client
  useEffect(() => {
    const now = new Date();
    const formatted = now.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    const suffix = Math.floor(100 + Math.random() * 900);
    Promise.resolve().then(() => {
      setBillDate(formatted);
      setBillNumber(`AAM-2026-${suffix}`);
    });
  }, []);

  // Import preloaded table order from Tables & QR tab when triggered
  useEffect(() => {
    if (!preloadedRequest) return;
    Promise.resolve().then(() => {
      setOrderMode("Dine-In");
      setTableId(preloadedRequest.tableId);
      if (preloadedRequest.items && preloadedRequest.items.length > 0) {
        setLines(
          preloadedRequest.items.map((it, idx) => ({
            id: `imp-${Date.now()}-${idx}`,
            name: it.name,
            quantity: it.quantity,
            price: it.price,
          }))
        );
      }
      onClearPreload?.();
    });
  }, [preloadedRequest, onClearPreload]);

  const orderRequests = useMemo(
    () => requests.filter((r) => r.items && r.items.length > 0),
    [requests]
  );

  const totals = useMemo(() => {
    const subtotal = lines.reduce(
      (sum, item) => sum + Math.max(0, item.price) * Math.max(1, item.quantity),
      0
    );

    const parsedDisc = Math.max(0, Number(discountValue) || 0);
    let discountAmount = 0;
    if (discountType === "percent") {
      discountAmount = Math.round((subtotal * Math.min(100, parsedDisc)) / 100);
    } else if (discountType === "flat") {
      discountAmount = Math.min(subtotal, Math.round(parsedDisc));
    }

    const extraAmount = Math.max(0, Math.round(Number(extraChargeAmount) || 0));
    const taxableAmount = Math.max(0, subtotal - discountAmount + extraAmount);
    const gstAmount = Math.round((taxableAmount * taxRate) / 100);
    const cgst = Math.round(gstAmount / 2);
    const sgst = gstAmount - cgst;
    const grandTotal = taxableAmount + gstAmount;

    return {
      subtotal,
      discountAmount,
      extraAmount,
      taxableAmount,
      gstAmount,
      cgst,
      sgst,
      grandTotal,
    };
  }, [lines, discountType, discountValue, extraChargeAmount, taxRate]);

  function addMenuDish() {
    const target = menuItems.find((m) => m.id === selectedMenuId) ?? menuItems[0];
    if (!target) return;
    setLines((prev) => {
      const existing = prev.find((l) => l.name === target.name);
      if (existing) {
        return prev.map((l) =>
          l.id === existing.id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [
        ...prev,
        {
          id: `menu-${Date.now()}`,
          name: target.name,
          quantity: 1,
          price: target.price,
        },
      ];
    });
  }

  function addCustomBlankLine() {
    setLines((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: "Custom Kitchen Item",
        quantity: 1,
        price: 150,
      },
    ]);
  }

  function updateLine(id: string, patch: Partial<ReceiptLineItem>) {
    setLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, ...patch } : line))
    );
  }

  function removeLine(id: string) {
    setLines((prev) => prev.filter((line) => line.id !== id));
  }

  function importFromOrder(reqId: string) {
    const req = requests.find((r) => r.id === reqId);
    if (!req) return;
    setOrderMode("Dine-In");
    setTableId(req.tableId);
    if (req.items && req.items.length > 0) {
      setLines(
        req.items.map((it, idx) => ({
          id: `req-${Date.now()}-${idx}`,
          name: it.name,
          quantity: it.quantity,
          price: it.price,
        }))
      );
    }
  }

  function resetReceipt() {
    setLines(DEFAULT_LINES);
    setDiscountType("none");
    setExtraChargeAmount("0");
    setGuestName("Valued Guest");
    setGuestPhone("");
    setPaymentMethod("UPI");
    setShowPaidStamp(true);
  }

  const formattedReceiptText = useMemo(() => {
    const itemLines = lines.map(
      (l) => `• ${l.name} x${l.quantity} — ₹${l.price * l.quantity}`
    );
    return [
      `*${RESTAURANT_INFO.name}* (${RESTAURANT_INFO.hindiName})`,
      `${RESTAURANT_INFO.address}`,
      `Bill No: ${billNumber} | ${billDate}`,
      `Order: ${orderMode}${orderMode === "Dine-In" ? ` (${tableId})` : ""}`,
      `Guest: ${guestName}`,
      `----------------------------`,
      ...itemLines,
      `----------------------------`,
      `Subtotal: ₹${totals.subtotal}`,
      totals.discountAmount > 0
        ? `Discount (${discountLabel}): -₹${totals.discountAmount}`
        : "",
      totals.extraAmount > 0
        ? `${extraChargeLabel}: +₹${totals.extraAmount}`
        : "",
      taxRate > 0 ? `GST (${taxRate}%): ₹${totals.gstAmount}` : "",
      `*Grand Total: ₹${totals.grandTotal}* (${paymentMethod})`,
      ``,
      footerNote,
      `Share a photo & Google Review: ${GOOGLE_REVIEW_LINKS.reviewAndPhotoUrl}`,
    ]
      .filter(Boolean)
      .join("\n");
  }, [
    lines,
    billNumber,
    billDate,
    orderMode,
    tableId,
    guestName,
    totals,
    discountLabel,
    extraChargeLabel,
    taxRate,
    paymentMethod,
    footerNote,
  ]);

  async function handleCopyText() {
    try {
      await navigator.clipboard.writeText(formattedReceiptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  }

  const whatsappHref = useMemo(() => {
    const cleanDigits = guestPhone.replace(/\D/g, "");
    const target =
      cleanDigits.length === 10
        ? `91${cleanDigits}`
        : cleanDigits.length >= 11
          ? cleanDigits
          : "";
    const base = target ? `https://wa.me/${target}` : "https://wa.me/";
    return `${base}?text=${encodeURIComponent(formattedReceiptText)}`;
  }, [guestPhone, formattedReceiptText]);

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-12">
      {/* ============================================================
          LEFT: FLEXIBLE RECEIPT BUILDER CONTROLS (Hidden on Print)
      ============================================================ */}
      <div className="no-print space-y-5 lg:col-span-7">
        {/* Style & Import Bar */}
        <div className="rounded-3xl border border-[#EFE7DA] bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                Step 1 · Receipt Design &amp; Quick Import
              </p>
              <h2 className="font-editorial text-2xl font-bold text-[#1C1917]">
                Customize Bill Format
              </h2>
            </div>
            <button
              type="button"
              onClick={resetReceipt}
              className="inline-flex items-center gap-1 rounded-full border border-[#E7DEC8] px-3 py-1.5 text-[11px] font-semibold text-[#57534E] hover:text-[#1C1917]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Sample
            </button>
          </div>

          {/* 3 Visual Style Presets */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {(
              [
                { id: "editorial", label: "Classic Editorial" },
                { id: "thermal", label: "Thermal 80mm" },
                { id: "royal", label: "Royal Celebration" },
              ] as const
            ).map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setReceiptStyle(style.id)}
                className={`min-h-[42px] rounded-2xl border px-3 py-2 text-xs font-bold transition ${
                  receiptStyle === style.id
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : "border-[#E7DEC8] bg-[#FFFBF5] text-[#44403C] hover:border-[#F97316]"
                }`}
              >
                {style.label}
              </button>
            ))}
          </div>

          {/* Quick Import from Live Table QR / Chef Lab Orders */}
          {orderRequests.length > 0 && (
            <div className="mt-4 rounded-2xl border border-[#FED7AA] bg-[#FFF7ED]/70 p-3.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                Import Live Table / Chef Lab Order:
              </label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {orderRequests.map((req) => (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => importFromOrder(req.id)}
                    className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#1C1917] ring-1 ring-[#FED7AA] transition hover:bg-[#F97316] hover:text-white"
                  >
                    Load {req.tableId} ({req.items?.length} items)
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Order & Guest Details */}
        <div className="rounded-3xl border border-[#EFE7DA] bg-white p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            Step 2 · Guest &amp; Order Details
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Bill / Invoice No.
              </label>
              <input
                type="text"
                value={billNumber}
                onChange={(e) => setBillNumber(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 font-mono text-xs font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Date &amp; Time
              </label>
              <input
                type="text"
                value={billDate}
                onChange={(e) => setBillDate(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Order Mode
              </label>
              <select
                value={orderMode}
                onChange={(e) => setOrderMode(e.target.value as OrderMode)}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs font-semibold"
              >
                <option value="Dine-In">Dine-In</option>
                <option value="Drive-Through">Drive-Through</option>
                <option value="Takeaway">Takeaway</option>
                <option value="Delivery">No-Contact Delivery</option>
                <option value="Event">Family Event / Party</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Table / Counter
              </label>
              <select
                value={tableId}
                onChange={(e) => setTableId(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs font-semibold"
              >
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label} ({t.zone})
                  </option>
                ))}
                <option value="Counter">Front Counter</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Guest Name
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Guest WhatsApp (Optional, for e-Bill)
              </label>
              <input
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Served By / Captain
              </label>
              <input
                type="text"
                value={captainName}
                onChange={(e) => setCaptainName(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                GSTIN (Optional)
              </label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="e.g., 22AAAAA0000A1Z5"
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 font-mono text-xs"
              />
            </div>
          </div>
        </div>

        {/* Dish Line Items */}
        <div className="rounded-3xl border border-[#EFE7DA] bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              Step 3 · Dish Items &amp; Custom Lines
            </p>
            <button
              type="button"
              onClick={addCustomBlankLine}
              className="inline-flex items-center gap-1 rounded-full border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-[11px] font-bold text-[#1C1917] hover:border-[#F97316]"
            >
              <Plus className="h-3 w-3" />
              Add Custom Item
            </button>
          </div>

          {/* Quick-Add from Live Menu */}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <select
              aria-label="Select dish from menu"
              value={selectedMenuId}
              onChange={(e) => setSelectedMenuId(e.target.value)}
              className="min-h-[42px] flex-1 rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-2 text-xs font-semibold"
            >
              {menuItems.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — ₹{m.price}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addMenuDish}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#1C1917] px-4 py-2 text-xs font-bold text-white hover:bg-[#EA580C]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Dish
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {lines.map((line) => (
              <div
                key={line.id}
                className="flex flex-col gap-2 rounded-2xl border border-[#EFE7DA] bg-[#FFFBF5] p-3 sm:flex-row sm:items-center"
              >
                <div className="flex-1 space-y-1">
                  <input
                    type="text"
                    aria-label="Dish name"
                    value={line.name}
                    onChange={(e) =>
                      updateLine(line.id, { name: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#E7DEC8] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1C1917]"
                  />
                  <input
                    type="text"
                    placeholder="Optional note (e.g., Less spicy, Extra butter)"
                    value={line.note || ""}
                    onChange={(e) =>
                      updateLine(line.id, { note: e.target.value })
                    }
                    className="w-full rounded-lg border border-transparent bg-transparent px-1 text-[11px] text-[#78716C] focus:border-[#E7DEC8] focus:bg-white"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 rounded-lg border border-[#E7DEC8] bg-white px-1.5 py-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateLine(line.id, {
                          quantity: Math.max(1, line.quantity - 1),
                        })
                      }
                      className="h-6 w-6 rounded text-xs font-bold hover:bg-[#F7F1E8]"
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-xs font-bold">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateLine(line.id, { quantity: line.quantity + 1 })
                      }
                      className="h-6 w-6 rounded text-xs font-bold hover:bg-[#F7F1E8]"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-[#78716C]">₹</span>
                    <input
                      type="number"
                      min={0}
                      aria-label="Unit price"
                      value={line.price}
                      onChange={(e) =>
                        updateLine(line.id, {
                          price: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-20 rounded-lg border border-[#E7DEC8] bg-white px-2 py-1.5 text-xs font-bold"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    aria-label={`Remove ${line.name}`}
                    className="rounded-lg p-1.5 text-[#A8A29E] hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Flexible Taxes, Discounts, Payment & Greeting */}
        <div className="rounded-3xl border border-[#EFE7DA] bg-white p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            Step 4 · Discounts, GST, Payment &amp; Review QR
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Discount Type
              </label>
              <select
                value={discountType}
                onChange={(e) =>
                  setDiscountType(e.target.value as DiscountType)
                }
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs font-semibold"
              >
                <option value="none">No Discount</option>
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Discount Value
              </label>
              <input
                type="number"
                min={0}
                disabled={discountType === "none"}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs font-bold disabled:opacity-50"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Discount Label
              </label>
              <input
                type="text"
                disabled={discountType === "none"}
                value={discountLabel}
                onChange={(e) => setDiscountLabel(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs disabled:opacity-50"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                GST Rate (%)
              </label>
              <select
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs font-semibold"
              >
                <option value={0}>0% (No GST)</option>
                <option value={5}>5% GST (2.5% CGST + 2.5% SGST)</option>
                <option value={12}>12% GST</option>
                <option value={18}>18% GST</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Extra Charge Label
              </label>
              <input
                type="text"
                value={extraChargeLabel}
                onChange={(e) => setExtraChargeLabel(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Extra Charge (₹)
              </label>
              <input
                type="number"
                min={0}
                value={extraChargeAmount}
                onChange={(e) => setExtraChargeAmount(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs font-bold"
              />
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
                Payment Mode
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as PaymentMethod)
                }
                className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs font-semibold"
              >
                <option value="UPI">UPI / PhonePe / GPay</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Split">Split (Cash + UPI)</option>
                <option value="Pending">Payment Pending</option>
              </select>
            </div>
            <div className="flex flex-wrap items-end gap-4 pb-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#1C1917]">
                <input
                  type="checkbox"
                  checked={showPaidStamp}
                  onChange={(e) => setShowPaidStamp(e.target.checked)}
                  className="h-4 w-4 accent-[#F97316]"
                />
                Show PAID Stamp
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#1C1917]">
                <input
                  type="checkbox"
                  checked={includeReviewQr}
                  onChange={(e) => setIncludeReviewQr(e.target.checked)}
                  className="h-4 w-4 accent-[#F97316]"
                />
                Google Review QR
              </label>
            </div>
          </div>

          <div className="mt-3">
            <label className="mb-1 block text-[11px] font-semibold text-[#57534E]">
              Custom Hinglish / Thank-You Greeting
            </label>
            <input
              type="text"
              value={footerNote}
              onChange={(e) => setFooterNote(e.target.value)}
              className="min-h-[40px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3 py-1.5 text-xs"
            />
          </div>
        </div>
      </div>

      {/* ============================================================
          RIGHT: LIVE RECEIPT PREVIEW + PRINT & WHATSAPP ACTIONS
      ============================================================ */}
      <div className="lg:col-span-5">
        <div className="sticky top-20 space-y-4">
          {/* Action Buttons */}
          <div className="no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#1C1917] px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-[#EA580C]"
            >
              <Printer className="h-4 w-4" />
              Print / Save PDF
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-[#EA580C]"
            >
              <MessageCircle className="h-4 w-4" />
              Send on WhatsApp
            </a>
            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#E7DEC8] bg-white px-4 py-2.5 text-xs font-bold text-[#1C1917] hover:border-[#F97316]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>

          {/* Printable Receipt Sheet */}
          <div
            className={`receipt-print-sheet relative overflow-hidden bg-white shadow-md ${
              receiptStyle === "thermal"
                ? "mx-auto max-w-[340px] rounded-xl border border-stone-300 p-5 font-mono text-[#1C1917]"
                : receiptStyle === "royal"
                  ? "rounded-[28px] border-2 border-[#D97706] bg-gradient-to-b from-[#FFFBF5] via-white to-[#FFF7ED]/60 p-6 sm:p-7"
                  : "rounded-3xl border border-[#EFE7DA] p-6 sm:p-7"
            }`}
          >
            {receiptStyle === "royal" && (
              <div className="mb-3 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#EA580C]">
                <Sparkles className="h-3 w-3" />
                Shahi Mehmaan Nawazi · आमंत्रण
                <Sparkles className="h-3 w-3" />
              </div>
            )}

            {/* Receipt Header */}
            <div className="border-b border-dashed border-[#D6D3D1] pb-4 text-center">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#F97316] text-white">
                <UtensilsCrossed className="h-4 w-4" />
              </div>
              <h3
                className={
                  receiptStyle === "thermal"
                    ? "text-lg font-extrabold uppercase tracking-wide"
                    : "font-editorial text-3xl font-bold text-[#1C1917]"
                }
              >
                {RESTAURANT_INFO.name}
              </h3>
              <p className="text-[11px] font-semibold text-[#EA580C]">
                {RESTAURANT_INFO.hindiName}
              </p>
              <p className="mt-1 text-[11px] text-[#57534E]">
                {RESTAURANT_INFO.address}
              </p>
              <p className="text-[11px] text-[#57534E]">
                Tel: {RESTAURANT_INFO.phone}
                {gstin ? ` · GSTIN: ${gstin}` : ""}
              </p>
            </div>

            {/* Meta Grid */}
            <div className="mt-3 grid grid-cols-2 gap-y-1 border-b border-dashed border-[#D6D3D1] pb-3 text-[11px] text-[#44403C]">
              <div>
                <span className="text-[#78716C]">Bill No:</span>{" "}
                <strong className="text-[#1C1917]">{billNumber}</strong>
              </div>
              <div className="text-right">
                <span className="text-[#78716C]">Mode:</span>{" "}
                <strong className="text-[#1C1917]">
                  {orderMode}
                  {orderMode === "Dine-In" ? ` (${tableId})` : ""}
                </strong>
              </div>
              <div>
                <span className="text-[#78716C]">Guest:</span>{" "}
                <strong className="text-[#1C1917]">{guestName}</strong>
              </div>
              <div className="text-right">
                <span className="text-[#78716C]">Captain:</span>{" "}
                <strong className="text-[#1C1917]">{captainName}</strong>
              </div>
              <div className="col-span-2 text-[10px] text-[#78716C]">
                Date: {billDate}
              </div>
            </div>

            {/* Line Items Table */}
            <div className="mt-3 border-b border-dashed border-[#D6D3D1] pb-3">
              <div className="mb-1.5 flex justify-between text-[10px] font-bold uppercase tracking-wider text-[#78716C]">
                <span>Item</span>
                <span>Qty × Rate = Amt</span>
              </div>
              <div className="space-y-2">
                {lines.map((line) => (
                  <div key={line.id} className="text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-[#1C1917]">
                        {line.name}
                      </span>
                      <span className="shrink-0 font-bold text-[#1C1917]">
                        ₹{line.price * line.quantity}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] text-[#78716C]">
                      <span>{line.note || ""}</span>
                      <span>
                        {line.quantity} × ₹{line.price}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals Breakdown */}
            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#57534E]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1C1917]">
                  ₹{totals.subtotal}
                </span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>{discountLabel || "Discount"}</span>
                  <span className="font-bold">−₹{totals.discountAmount}</span>
                </div>
              )}
              {totals.extraAmount > 0 && (
                <div className="flex justify-between text-[#57534E]">
                  <span>{extraChargeLabel || "Extra Charge"}</span>
                  <span className="font-semibold text-[#1C1917]">
                    +₹{totals.extraAmount}
                  </span>
                </div>
              )}
              {taxRate > 0 && (
                <>
                  <div className="flex justify-between text-[11px] text-[#78716C]">
                    <span>CGST ({taxRate / 2}%)</span>
                    <span>₹{totals.cgst}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-[#78716C]">
                    <span>SGST ({taxRate / 2}%)</span>
                    <span>₹{totals.sgst}</span>
                  </div>
                </>
              )}

              <div className="flex items-center justify-between border-t border-[#EFE7DA] pt-2.5 text-base font-extrabold text-[#1C1917]">
                <span>Grand Total</span>
                <span className="inline-flex items-center gap-1.5 text-xl text-[#EA580C]">
                  <Receipt className="h-4 w-4" />₹{totals.grandTotal}
                </span>
              </div>
            </div>

            {/* Payment & PAID Stamp */}
            <div className="mt-3 flex items-center justify-between rounded-xl bg-[#FFFBF5] px-3 py-2 text-[11px]">
              <span className="text-[#57534E]">
                Payment: <strong className="text-[#1C1917]">{paymentMethod}</strong>
              </span>
              {showPaidStamp && paymentMethod !== "Pending" && (
                <span className="rounded-full border border-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                  PAID ✓
                </span>
              )}
            </div>

            {/* Footer Greeting + Optional Google Review & Photo QR */}
            <div className="mt-4 border-t border-dashed border-[#D6D3D1] pt-4 text-center">
              <p className="font-editorial text-base font-semibold italic text-[#1C1917]">
                &ldquo;{footerNote}&rdquo;
              </p>

              {includeReviewQr && (
                <div className="mt-3 flex flex-col items-center">
                  <QrCodeCanvas
                    value={GOOGLE_REVIEW_LINKS.reviewAndPhotoUrl}
                    tableId="google-review"
                    size={88}
                    showDownload={false}
                  />
                  <p className="mt-1.5 text-[10px] font-bold text-[#EA580C]">
                    Scan to Share a Google Review &amp; Dish Photo ★
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
