"use client";

import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  BookOpen,
  CalendarCheck,
  ChefHat,
  ExternalLink,
  Printer,
  QrCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Utensils,
} from "lucide-react";

type AdminTab = "bookings" | "tables" | "menu" | "qr" | "receipt" | "guide";

interface StaffHinglishGuideProps {
  onJumpToTab: (tab: AdminTab) => void;
}

const SYSTEM_FLOW = [
  {
    step: "01",
    title: "Guest Phone / Table QR",
    hinglish: "Mehmaan apna phone camera khol kar table ka QR scan karte hain ya website par aate hain.",
    icon: Smartphone,
  },
  {
    step: "02",
    title: "Smart Website Experience",
    hinglish: "Bina kisi app download ke unhe live Veg/Non-Veg menu, price aur table booking form dikhta hai.",
    icon: Utensils,
  },
  {
    step: "03",
    title: "Staff Portal Control",
    hinglish: "Har booking, table request aur menu update seedha is Surakshit Staff Dashboard mein aata hai.",
    icon: ShieldCheck,
  },
  {
    step: "04",
    title: "Kitchen & Table Seva",
    hinglish: "Staff 1 click se booking approve karte hain, request attend karte hain aur garma-garam seva dete hain.",
    icon: ChefHat,
  },
];

const PANEL_GUIDES = [
  {
    id: "bookings" as const,
    number: "Panel 01",
    badge: "Table Reservations",
    title: "Bookings & Approvals — Mehmaan Ki Table Pakki Karein",
    icon: CalendarCheck,
    accentBg: "bg-[#FFF7ED] text-[#EA580C]",
    steps: [
      "Jab koi customer /book page se dinner ya lunch request bhejta hai, woh turant yahan 'Pending' status ke saath dikhti hai.",
      "Guest ka naam, kitne log hain (e.g., 4 Guests), time slot aur seating choice (Family Lounge / Main Hall) check karein.",
      "Dropdown se ek khali table (jaise T05 ya T08) chunein aur hare rang ke 'Approve' button par click karein.",
      "Approve karte hi customer apne phone par Reference Code (AAM-XXXX) daal kar 'Confirmed + Table Number' live dekh sakta hai.",
    ],
    tip: "Agar hall full ho toh 'Decline' dabayein aur phone number par call karke naya time slot suggest karein.",
  },
  {
    id: "tables" as const,
    number: "Panel 02",
    badge: "Live QR Service",
    title: "Tables & QR Requests — Har Table Ki Live Khabar",
    icon: BellRing,
    accentBg: "bg-amber-50 text-amber-700",
    steps: [
      "Jab table par baithe mehmaan QR scan karke 'Water', 'Call Waiter', 'Request Bill', ya 'Order Tray' dabate hain, turant orange alert aata hai.",
      "Table number (jaise T05) aur unki demand padh kar waiter ko bhejein, aur kaam hone par 'Mark Attended' daba dein.",
      "Right side ke Floor Table Board (T01 se T12) par har table ko 1 tap mein 'Available', 'Occupied' ya 'Reserved' mark karein.",
    ],
    tip: "Walk-in guest ke baithte hi table ko 'Occupied' mark karne se dusre staff ko sahi availability dikhti hai.",
  },
  {
    id: "menu" as const,
    number: "Panel 03",
    badge: "Kitchen Sync",
    title: "Menu & Pricing — Rate Aur Availability Turant Badlein",
    icon: Utensils,
    accentBg: "bg-emerald-50 text-emerald-700",
    steps: [
      "Agar kitchen mein koi dish khatam ho jaye (jaise Mutton Dum Biryani), bas 'In Stock' pill par tap karke use 'Sold Out' kar dein.",
      "Customer ke phone menu par woh dish turant 'Currently Sold Out' dikhne lagegi — bina confusion ke.",
      "Kisi bhi dish ka rate badalne ke liye naya ₹ amount likhein aur 'Save' par tap karein.",
      "Weekend ya tyohaar par '+ Add Seasonal Dish' button se nayi special dish turant menu mein jodein.",
    ],
    tip: "Subah kitchen open hote hi sabhi Sold Out dishes ko wapas 'In Stock' check kar lena achhi aadat hai.",
  },
  {
    id: "qr" as const,
    number: "Panel 04",
    badge: "Print & Handover",
    title: "QR Studio & Print Cards — Har Table Ka Unique QR",
    icon: QrCode,
    accentBg: "bg-purple-50 text-purple-700",
    steps: [
      "T01 se T12 tak har table ka apna alag QR code bana hua hai (/menu?table=T05).",
      "Print nikalne se pehle upar wale box mein apni live website ka link (jaise https://aamantran.in) check karein.",
      "'Print All 12 Table Tent Cards' dabane par 2-column sundar print layout khulega jise aap seedha table stand par rakh sakte hain.",
      "Aap kisi ek table ka alag PNG image bhi 'Download PNG' se save kar sakte hain.",
    ],
    tip: "QR cards ko laminate karke har table ke center par rakhein taaki mehmaan aasani se scan kar sakein.",
  },
  {
    id: "receipt" as const,
    number: "Panel 05",
    badge: "Flexible Billing",
    title: "Receipt Maker — Sundar Print & WhatsApp e-Bill",
    icon: Receipt,
    accentBg: "bg-rose-50 text-rose-700",
    steps: [
      "Tables & QR se aaye kisi bhi order ko 1 click mein 'Load T05' se import karein, ya live Menu se dishes add karein / Custom Item likhein.",
      "Apni pasand ka design chunein: Classic Editorial, Thermal 80mm POS slip, ya Royal Celebration bill.",
      "Percent (%) ya Flat ₹ Discount, GST (0% / 5% / 12% / 18%), Extra Charge, Payment mode (UPI/Cash/Card) aur Hinglish thank-you line set karein.",
      "'Print / Save PDF' se clean bill print karein ya 'Send on WhatsApp' se seedha guest ke phone par e-Receipt aur Google Review QR bhejein!",
    ],
    tip: "Bill par 'Google Review QR' tick on rakhne se khush mehmaan turant photo aur review post kar sakte hain.",
  },
];

export function StaffHinglishGuide({ onJumpToTab }: StaffHinglishGuideProps) {
  return (
    <div className="mt-6 space-y-8">
      {/* Regal Heritage Header Banner */}
      <section className="relative overflow-hidden rounded-[28px] border border-[#E7D8C0] bg-gradient-to-br from-[#FFFBF5] via-[#FFF7ED]/70 to-[#F7EFE2] p-6 shadow-sm sm:p-10">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#F97316]/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-44 w-44 rounded-full bg-[#D97706]/10 blur-2xl" />

        <div className="relative mx-auto max-w-3xl text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#FED7AA] bg-white/90 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#EA580C] shadow-xs">
            <Sparkles className="h-3.5 w-3.5" />
            आमंत्रण सेवा दर्शन · Staff Handbook
          </div>

          <h2 className="font-editorial mt-4 text-3xl font-bold tracking-wide text-[#1C1917] sm:text-5xl">
            Atithi Devo Bhava — System Guide
          </h2>

          <p className="font-editorial mt-2 text-lg italic text-[#78716C] sm:text-xl">
            &ldquo;Mehmaan ki seva mein parampara aur aadhunik suvidha ka sundar sangam&rdquo;
          </p>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#44403C]">
            Namaste Aamantran Team! Yeh guide aapke poore website aur QR dining
            system ko asaan <strong>Hinglish</strong> mein samjhati hai — taaki
            har captain, manager aur kitchen member bina kisi confusion ke
            customers ko shandaar service de sake.
          </p>
        </div>

        {/* 4-Step End-to-End Architecture Flow */}
        <div className="relative mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SYSTEM_FLOW.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col rounded-2xl border border-[#EFE7DA] bg-white/95 p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-editorial text-xl font-bold text-[#EA580C]">
                    {item.step}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF7ED] text-[#F97316]">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-extrabold text-[#1C1917]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
                  {item.hinglish}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Panel-by-Panel Detailed Hinglish Cards */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              Har Panel Ki Puri Jankari
            </p>
            <h3 className="font-editorial text-2xl font-bold text-[#1C1917] sm:text-3xl">
              Dashboard Ke Charon Mukhya Bhaag
            </h3>
          </div>
          <p className="text-xs text-[#78716C]">
            Kisi bhi card ke niche button dabakar seedha us panel par jayein.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {PANEL_GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <article
                key={guide.id}
                className="flex flex-col justify-between rounded-3xl border border-[#EFE7DA] bg-white p-6 shadow-xs transition hover:border-[#FED7AA]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${guide.accentBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#78716C]">
                          {guide.number} · {guide.badge}
                        </span>
                        <h4 className="font-editorial text-xl font-bold leading-snug text-[#1C1917]">
                          {guide.title}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <ol className="mt-4 space-y-2.5">
                    {guide.steps.map((stepText, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[#44403C]"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F7F1E8] text-[10px] font-extrabold text-[#1C1917]">
                          {idx + 1}
                        </span>
                        <span>{stepText}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-4 rounded-2xl border border-[#EFE7DA] bg-[#FFFBF5] px-4 py-3 text-xs text-[#57534E]">
                    <strong className="text-[#EA580C]">Staff Pro Tip:</strong>{" "}
                    {guide.tip}
                  </div>
                </div>

                <div className="mt-5 border-t border-[#F5EFE6] pt-4">
                  <button
                    type="button"
                    onClick={() => onJumpToTab(guide.id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#EA580C]"
                  >
                    Is Panel Ko Kholein
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Customer-Facing Pages Overview + Security Rules */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Customer Pages Explained in Hinglish */}
        <section className="rounded-3xl border border-[#EFE7DA] bg-white p-6 lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            <BookOpen className="h-4 w-4" />
            Customer Website Pages (Bahar Ka View)
          </div>
          <h3 className="font-editorial mt-1 text-2xl font-bold text-[#1C1917]">
            Guests Ko Website Par Kya Dikhta Hai?
          </h3>

          <div className="mt-4 space-y-3">
            <div className="flex flex-col justify-between gap-2 rounded-2xl border border-[#EFE7DA] bg-[#FFFBF5] p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-extrabold text-[#1C1917]">
                  1. Home Page (/) — Pehli Jhalak
                </p>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  Aamantran ka hero biryani showcase, Signature Dishes, Ambience
                  photos aur 2,380+ Google reviews ki jhalak.
                </p>
              </div>
              <Link
                href="/"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#EA580C] hover:underline"
              >
                Dekhein <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            <div className="flex flex-col justify-between gap-2 rounded-2xl border border-[#EFE7DA] bg-[#FFFBF5] p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-extrabold text-[#1C1917]">
                  2. Smart Digital Menu &amp; Table QR (/menu?table=T05)
                </p>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  Veg/Non-Veg filter, Spicy/Comforting mood search, aur table par
                  baithe-baithe Water / Waiter / Bill request bhejne ki suvidha.
                </p>
              </div>
              <Link
                href="/menu?table=T05"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#EA580C] hover:underline"
              >
                QR Demo <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            <div className="flex flex-col justify-between gap-2 rounded-2xl border border-[#EFE7DA] bg-[#FFFBF5] p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-extrabold text-[#1C1917]">
                  3. Table Booking &amp; Tracker (/book)
                </p>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  Guest online booking request bhejta hai aur apna Reference Code
                  (jaise AAM-4821) daal kar status check karta hai.
                </p>
              </div>
              <Link
                href="/book"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#EA580C] hover:underline"
              >
                Dekhein <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </section>

        {/* Security & Daily Shift Rules */}
        <section className="rounded-3xl border border-[#E7D8C0] bg-[#1C1917] p-6 text-white lg:col-span-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDBA74]">
            <ShieldCheck className="h-4 w-4" />
            Suraksha Aur Staff Niyam
          </div>
          <h3 className="font-editorial mt-1 text-2xl font-bold text-white">
            Website Security &amp; Daily Routine
          </h3>

          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-stone-300">
            <li className="flex items-start gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F97316]" />
              <span>
                <strong className="text-white">Anti-Fake-Table Shield:</strong>{" "}
                Har QR mein cryptographic signature aur 4-digit Table Code hota
                hai — koi bhi doosri table ya ghar se kisi aur ki table par
                nakli order nahi bhej sakta. Guest uthne par &lsquo;Rotate&rsquo;
                dabayein ya table Available karein!
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F97316]" />
              <span>
                <strong className="text-white">HttpOnly Session Lock:</strong>{" "}
                Bina staff login ke koi bhi bahari vyakti aapka menu rate,
                booking status ya guest phone number nahi badal sakta.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F97316]" />
              <span>
                <strong className="text-white">Privacy Protection:</strong>{" "}
                Public booking tracker par customer ke mobile number ke aakhri 4
                digits hi dikhte hain — poora number sirf Staff Portal mein
                surakshit rehta hai.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F97316]" />
              <span>
                <strong className="text-white">Spam Shield:</strong> Nakli
                bookings rokne ke liye server par automatic rate-limiting aur
                input validation laga hua hai.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F97316]" />
              <span>
                <strong className="text-white">Shift End Rule:</strong> Raat
                11:30 PM closing par <strong>Sign Out</strong> button zaroor
                dabayein aur naye staff ko apna passcode surakshit rakhein.
              </span>
            </li>
          </ul>

          <button
            type="button"
            onClick={() => window.print()}
            className="mt-6 inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#EA580C]"
          >
            <Printer className="h-4 w-4" />
            Print Staff Training Sheet
          </button>
        </section>
      </div>
    </div>
  );
}
