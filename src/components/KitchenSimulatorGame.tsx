"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChefHat,
  CheckCircle2,
  Flame,
  MessageCircle,
  ReceiptText,
  RotateCcw,
  Sparkles,
  Utensils,
} from "lucide-react";
import { GoogleReviewPrompt } from "@/components/GoogleReviewPrompt";
import { RESTAURANT_INFO } from "@/data/aamantran";
import {
  calculateCustomDishBill,
  CUSTOM_KITCHEN_PREP_FEE,
  generateFunnyDishTitle,
  SIMULATOR_ADDONS,
  SIMULATOR_BASES,
  SIMULATOR_SPICES,
} from "@/data/kitchen-simulator";

const COOKING_STAGES = [
  "Ustad ji garam handi par butter aur jeera tadka laga rahe hain...",
  "Aapke chune hue masale aur secret Raigarh tadka mix ho raha hai...",
  "Chef ne taste check kiya: 'Wah! Ekdum shaandaar bana hai!'",
];

const TABLE_IDS = Array.from({ length: 12 }, (_, i) =>
  `T${String(i + 1).padStart(2, "0")}`
);

export function KitchenSimulatorGame() {
  const [guestAlias, setGuestAlias] = useState("");
  const [selectedBaseId, setSelectedBaseId] = useState(SIMULATOR_BASES[0].id);
  const [selectedSpiceId, setSelectedSpiceId] = useState(
    SIMULATOR_SPICES[1].id
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([
    "nawab-crunch",
  ]);
  const [chefNote, setChefNote] = useState("");
  const [verifiedTable, setVerifiedTable] = useState("");
  const [tableId, setTableId] = useState("");
  const [tablePinInput, setTablePinInput] = useState("");

  const [cookingStage, setCookingStage] = useState<number | null>(null);
  const [cookedDishTitle, setCookedDishTitle] = useState<string | null>(null);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const selectedBase = useMemo(
    () =>
      SIMULATOR_BASES.find((b) => b.id === selectedBaseId) ?? SIMULATOR_BASES[0],
    [selectedBaseId]
  );
  const selectedSpice = useMemo(
    () =>
      SIMULATOR_SPICES.find((s) => s.id === selectedSpiceId) ??
      SIMULATOR_SPICES[0],
    [selectedSpiceId]
  );
  const selectedAddons = useMemo(
    () => SIMULATOR_ADDONS.filter((a) => selectedAddonIds.includes(a.id)),
    [selectedAddonIds]
  );

  const bill = useMemo(
    () => calculateCustomDishBill(selectedBase, selectedSpice, selectedAddons),
    [selectedBase, selectedSpice, selectedAddons]
  );

  useEffect(() => {
    fetch("/api/table-session")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.verifiedTableId) {
          setVerifiedTable(data.verifiedTableId);
          setTableId(data.verifiedTableId);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (cookingStage === null) return;
    if (cookingStage < COOKING_STAGES.length - 1) {
      const timer = setTimeout(() => {
        setCookingStage((prev) => (prev !== null ? prev + 1 : null));
      }, 750);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setCookingStage(null);
        setCookedDishTitle(
          generateFunnyDishTitle(
            guestAlias,
            selectedBase,
            selectedSpice,
            selectedAddons
          )
        );
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [
    cookingStage,
    guestAlias,
    selectedBase,
    selectedSpice,
    selectedAddons,
  ]);

  function toggleAddon(id: string) {
    setCookedDishTitle(null);
    setOrderCompleted(false);
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleStartCooking() {
    setOrderCompleted(false);
    setCookedDishTitle(null);
    setCookingStage(0);
  }

  function resetLab() {
    setCookedDishTitle(null);
    setOrderCompleted(false);
    setCookingStage(null);
    setSelectedAddonIds([]);
    setChefNote("");
  }

  async function submitCustomTableOrder() {
    const activeTable = verifiedTable || tableId;
    if (!activeTable) {
      setToast("Select a table and enter its 4-digit Table Code, or order on WhatsApp.");
      setTimeout(() => setToast(null), 4000);
      return;
    }

    setSubmitting(true);
    try {
      const title =
        cookedDishTitle ||
        generateFunnyDishTitle(
          guestAlias,
          selectedBase,
          selectedSpice,
          selectedAddons
        );
      const res = await fetch("/api/assistance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableId: activeTable,
          tablePin: !verifiedTable ? tablePinInput.trim() : undefined,
          type: "order",
          details: `Custom Chef Lab Order: ${title} (${selectedSpice.name}${
            chefNote ? ` · Note: ${chefNote}` : ""
          }) — Separate Custom Bill: ₹${bill.grandTotal}`,
          items: [
            {
              name: `${title} (Custom Base + Prep)`,
              quantity: 1,
              price: bill.basePrice + bill.spiceCharge + bill.customPrepFee,
            },
            ...selectedAddons.map((addon) => ({
              name: `Add-on: ${addon.name}`,
              quantity: 1,
              price: addon.charge,
            })),
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not verify table code.");
      }
      setOrderCompleted(true);
      setToast(
        `Custom dish sent to Aamantran kitchen for Table ${activeTable}!`
      );
      setTimeout(() => setToast(null), 4000);
    } catch (err) {
      setToast(
        err instanceof Error
          ? err.message
          : "Could not send to table desk. Please try WhatsApp order."
      );
      setTimeout(() => setToast(null), 4000);
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappText = useMemo(() => {
    const title =
      cookedDishTitle ||
      generateFunnyDishTitle(
        guestAlias,
        selectedBase,
        selectedSpice,
        selectedAddons
      );
    const addonLines =
      selectedAddons.length > 0
        ? selectedAddons.map((a) => `  + ${a.name}: ₹${a.charge}`).join("\n")
        : "  + No extra toppings";
    return [
      `Namaste Aamantran! Custom Chef Lab Order:`,
      `Dish: ${title}`,
      `Base (${selectedBase.name}): ₹${bill.basePrice}`,
      `Spice (${selectedSpice.name}): ₹${bill.spiceCharge}`,
      `Separate Add-ons:\n${addonLines}`,
      `Custom Kitchen Prep Fee: ₹${bill.customPrepFee}`,
      `Total Custom Bill: ₹${bill.grandTotal}`,
      tableId ? `Table: ${tableId}` : "Takeaway / Dine-in Enquiry",
      chefNote ? `Note: ${chefNote}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }, [
    cookedDishTitle,
    guestAlias,
    selectedBase,
    selectedSpice,
    selectedAddons,
    bill,
    tableId,
    chefNote,
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1C1917] px-4 py-2.5 text-xs font-semibold text-white shadow-xl md:bottom-6">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#EA580C] ring-1 ring-[#FED7AA]">
          <ChefHat className="h-3.5 w-3.5" />
          Aamantran Chef&apos;s Secret Lab · Interactive Game
        </span>
        <h1 className="font-editorial mt-3 text-4xl font-bold tracking-tight text-[#1C1917] sm:text-5xl">
          Apni Khud Ki Unique Dish Banayein!
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
          Tell Ustad Ji what you&apos;re craving! Play our funny kitchen
          simulator to invent a 1-of-1 custom dish.{" "}
          <strong className="text-[#1C1917]">
            Separate custom preparation &amp; add-on charges apply clearly
            item-by-item.
          </strong>
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left: Interactive Game Controls */}
        <div className="space-y-6 lg:col-span-7">
          {/* Nickname */}
          <div className="rounded-3xl border border-[#EFE7DA] bg-white p-5 shadow-xs sm:p-6">
            <label
              htmlFor="guest-alias"
              className="block text-xs font-bold uppercase tracking-wider text-[#EA580C]"
            >
              Step 0 · Chef Ko Apna Nickname Batayein (No Login!)
            </label>
            <input
              id="guest-alias"
              type="text"
              value={guestAlias}
              onChange={(e) => setGuestAlias(e.target.value)}
              placeholder="e.g., Chef Rohan, Biryani King, Foodie Priya..."
              className="mt-2 min-h-[44px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-4 py-2.5 text-sm text-[#1C1917] focus:border-[#F97316] focus:outline-none"
            />
          </div>

          {/* Step 1: Base Canvas */}
          <div className="rounded-3xl border border-[#EFE7DA] bg-white p-5 shadow-xs sm:p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              Step 1 · Pick Your Base Canvas
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {SIMULATOR_BASES.map((base) => {
                const active = base.id === selectedBaseId;
                return (
                  <button
                    key={base.id}
                    type="button"
                    onClick={() => {
                      setSelectedBaseId(base.id);
                      setCookedDishTitle(null);
                    }}
                    className={`flex items-start justify-between gap-2 rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-[#F97316] bg-[#FFF7ED] ring-1 ring-[#F97316]"
                        : "border-[#EFE7DA] bg-[#FFFBF5] hover:border-[#1C1917]"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[#1C1917]">
                        <span className="mr-1.5">{base.emoji}</span>
                        {base.name}
                      </p>
                      <p className="mt-1 text-[11px] text-[#57534E]">
                        {base.hinglishTag}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#EA580C] shadow-xs">
                      ₹{base.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Spice Drama */}
          <div className="rounded-3xl border border-[#EFE7DA] bg-white p-5 shadow-xs sm:p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              Step 2 · Kitna Teekha Chalega? (Spice Drama)
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {SIMULATOR_SPICES.map((spice) => {
                const active = spice.id === selectedSpiceId;
                return (
                  <button
                    key={spice.id}
                    type="button"
                    onClick={() => {
                      setSelectedSpiceId(spice.id);
                      setCookedDishTitle(null);
                    }}
                    className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-[#1C1917] bg-[#1C1917] text-white"
                        : "border-[#EFE7DA] bg-[#FFFBF5] text-[#1C1917] hover:border-[#F97316]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-extrabold">
                        {spice.name}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          active
                            ? "bg-[#F97316] text-white"
                            : "bg-white text-[#EA580C]"
                        }`}
                      >
                        {spice.extraCharge === 0
                          ? "Free"
                          : `+₹${spice.extraCharge}`}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-[11px] italic ${
                        active ? "text-stone-300" : "text-[#57534E]"
                      }`}
                    >
                      &ldquo;{spice.hinglishQuote}&rdquo;
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Funny Add-ons (Separate Charges) */}
          <div className="rounded-3xl border border-[#EFE7DA] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                Step 3 · VIP Toppings &amp; Tadka Add-ons
              </p>
              <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[10px] font-bold text-[#EA580C]">
                Separate Charges Apply
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {SIMULATOR_ADDONS.map((addon) => {
                const checked = selectedAddonIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                      checked
                        ? "border-[#F97316] bg-[#FFF7ED]"
                        : "border-[#EFE7DA] bg-[#FFFBF5] hover:border-[#1C1917]"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-[#1C1917]">
                        {addon.name}
                      </p>
                      <p className="text-[11px] text-[#78716C]">
                        {addon.funnyNote}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                        checked
                          ? "bg-[#F97316] text-white"
                          : "bg-white text-[#1C1917] ring-1 ring-[#E7DEC8]"
                      }`}
                    >
                      {checked ? `Added +₹${addon.charge}` : `+₹${addon.charge}`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-[#1C1917]">
                Special Chef Instruction (Optional)
              </label>
              <input
                type="text"
                value={chefNote}
                onChange={(e) => setChefNote(e.target.value)}
                placeholder="e.g., Extra crispy onions, less oil, extra lemon..."
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E7DEC8] bg-[#FFFBF5] px-3.5 py-2 text-xs focus:border-[#F97316] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right: Live Itemized Bill + Cooking Simulation + Post-Order Review */}
        <div className="space-y-5 lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[#E7D8C0] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#F5EFE6] pb-4">
              <div className="flex items-center gap-2">
                <ReceiptText className="h-5 w-5 text-[#F97316]" />
                <h2 className="font-editorial text-2xl font-bold text-[#1C1917]">
                  Separate Custom Billing
                </h2>
              </div>
              <button
                type="button"
                onClick={resetLab}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#78716C] hover:text-[#1C1917]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            {/* Itemized Breakdown */}
            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between text-[#44403C]">
                <span>1. Base ({selectedBase.name})</span>
                <span className="font-bold text-[#1C1917]">
                  ₹{bill.basePrice}
                </span>
              </div>
              <div className="flex justify-between text-[#44403C]">
                <span>2. Spice Drama ({selectedSpice.name})</span>
                <span className="font-bold text-[#1C1917]">
                  ₹{bill.spiceCharge}
                </span>
              </div>
              {selectedAddons.map((addon) => (
                <div
                  key={addon.id}
                  className="flex justify-between text-[#44403C]"
                >
                  <span>+ {addon.name}</span>
                  <span className="font-bold text-[#1C1917]">
                    ₹{addon.charge}
                  </span>
                </div>
              ))}
              <div className="flex justify-between text-[#EA580C]">
                <span>3. Custom Kitchen Prep Fee (Separate)</span>
                <span className="font-bold">₹{CUSTOM_KITCHEN_PREP_FEE}</span>
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-[#E7DEC8] pt-3 text-base font-extrabold text-[#1C1917]">
                <span>Total Custom Dish Charge</span>
                <span className="text-xl text-[#EA580C]">
                  ₹{bill.grandTotal}
                </span>
              </div>
            </div>

            <p className="mt-3 rounded-xl bg-[#FFFBF5] p-3 text-[11px] leading-relaxed text-[#57534E]">
              <strong>Billing Policy:</strong> Custom Chef Lab dishes are
              crafted separately from standard menu combos; base, spice,
              add-on, and ₹{CUSTOM_KITCHEN_PREP_FEE} custom prep charges apply
              separately as itemized above.
            </p>

            {/* Cooking Simulation Trigger */}
            {cookingStage !== null ? (
              <div className="mt-5 rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] p-5 text-center">
                <Flame className="mx-auto h-8 w-8 animate-bounce text-[#EA580C]" />
                <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
                  Cooking Simulation Live...
                </p>
                <p className="mt-1 text-sm font-bold text-[#1C1917]">
                  {COOKING_STAGES[cookingStage]}
                </p>
              </div>
            ) : cookedDishTitle ? (
              <div className="mt-5 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#EA580C]" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      Dish Ready in Simulator!
                    </p>
                    <h3 className="font-editorial text-2xl font-bold text-[#1C1917]">
                      {cookedDishTitle}
                    </h3>
                  </div>
                </div>

                {verifiedTable ? (
                  <p className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-emerald-700">
                    ✓ Verified Table Session: {verifiedTable}
                  </p>
                ) : (
                  <div className="space-y-2">
                    <label className="block text-[11px] font-semibold text-[#44403C]">
                      Sitting at a table? Select Table + 4-digit Table Code:
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={tableId}
                        onChange={(e) => setTableId(e.target.value)}
                        className="min-h-[40px] flex-1 rounded-xl border border-[#E7DEC8] bg-white px-3 py-1.5 text-xs font-semibold"
                      >
                        <option value="">WhatsApp / Takeaway</option>
                        {TABLE_IDS.map((id) => (
                          <option key={id} value={id}>
                            Table {id}
                          </option>
                        ))}
                      </select>
                      {tableId && (
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={tablePinInput}
                          onChange={(e) =>
                            setTablePinInput(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="4-digit Code"
                          className="min-h-[40px] w-28 rounded-xl border border-[#E7DEC8] bg-white px-2.5 py-1.5 text-center font-mono text-xs font-bold"
                        />
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  {(verifiedTable || tableId) && (
                    <button
                      type="button"
                      disabled={
                        submitting ||
                        (!verifiedTable && tablePinInput.length < 4)
                      }
                      onClick={submitCustomTableOrder}
                      className="min-h-[44px] w-full rounded-full bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white shadow transition hover:bg-[#EA580C] disabled:opacity-60"
                    >
                      {submitting
                        ? "Sending to Kitchen..."
                        : `Order for Table ${verifiedTable || tableId} (₹${bill.grandTotal})`}
                    </button>
                  )}
                  <a
                    href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
                      whatsappText
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOrderCompleted(true)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1C1917] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#292524]"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-400" />
                    Order Custom Dish on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleStartCooking}
                className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#F97316] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#F97316]/25 transition hover:bg-[#EA580C]"
              >
                <Utensils className="h-4 w-4" />
                Cook My Unique Dish! (₹{bill.grandTotal})
              </button>
            )}
          </div>

          {/* Post-Order Google Review & Photo Post Prompt */}
          {orderCompleted && (
            <GoogleReviewPrompt
              contextLabel="Custom Dish Ordered! No Login Needed"
              onDismiss={() => setOrderCompleted(false)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
