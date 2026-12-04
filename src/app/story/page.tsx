import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Clock,
  Flame,
  HeartHandshake,
  MapPin,
  Palette,
  Phone,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { RESTAURANT_INFO } from "@/data/aamantran";

export const metadata = {
  title: "Our Heritage & Brand Identity",
  description:
    "Discover the story, culinary philosophy, and warm visual identity of Aamantran Restaurant in Chakradhar Nagar, Raigarh.",
};

const BRAND_SWATCHES = [
  { name: "Warm Ivory", hex: "#FFFBF5", role: "Primary Canvas" },
  { name: "Saffron Spice", hex: "#F97316", role: "Signature Action" },
  { name: "Espresso Ink", hex: "#1C1917", role: "Editorial Type" },
  { name: "Sandstone Cream", hex: "#EFE5D5", role: "Heritage Card" },
];

export default function StoryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#EA580C] ring-1 ring-[#FED7AA]">
          <Sparkles className="h-3.5 w-3.5" />
          Phase 1 &amp; 3 · Brand Legacy
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#1C1917] sm:text-5xl">
          आमंत्रण — An Invitation to Gather Around Good Food
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#57534E]">
          In Indian hospitality, <em>Aamantran</em> means an open-hearted
          invitation. For families, students, and travellers across Raigarh, our
          Chakradhar Nagar dining room has become a trusted table for slow-cooked
          biryani, charcoal kebabs, and unhurried conversation.
        </p>
      </div>

      {/* Hero Ambience Spread */}
      <div className="mt-10 grid gap-6 md:grid-cols-12">
        <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-[#EFE7DA] md:col-span-7 md:aspect-auto md:min-h-[380px]">
          <Image
            src="/images/ambience-dining.jpg"
            alt="Aamantran Restaurant Chakradhar Nagar Dining Room"
            fill
            sizes="(max-width: 768px) 100vw, 60vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-between rounded-3xl border border-[#EFE7DA] bg-white p-7 md:col-span-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              Chakradhar Nagar, Raigarh
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#1C1917]">
              Rooted in Quality, Portions &amp; Warmth
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
              Built around accessible comfort — starting at ₹200 per dish — we
              believe celebratory dining should feel welcoming every day of the
              week. Whether it&apos;s a Friday evening biryani feast, quick
              drive-through pickup, or a quiet family dinner, every plate leaves
              our kitchen hot and freshly spiced.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#F5EFE6] pt-5">
            <div>
              <p className="text-2xl font-extrabold text-[#1C1917]">
                {RESTAURANT_INFO.rating}★
              </p>
              <p className="text-xs text-[#78716C]">
                {RESTAURANT_INFO.reviewCount.toLocaleString("en-IN")}+ Google
                Reviews
              </p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-[#1C1917]">
                11:30 PM
              </p>
              <p className="text-xs text-[#78716C]">Open Daily for Dinner</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Culinary Pillars */}
      <section className="mt-16">
        <h2 className="text-center text-2xl font-extrabold text-[#1C1917] sm:text-3xl">
          Our Kitchen Philosophy
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-3xl border border-[#EFE7DA] bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#EA580C]">
              <Flame className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#1C1917]">
              Sealed Dum Biryani Craft
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
              Layered saffron basmati, caramelized onions, fresh mint, and
              tender cuts sealed under slow heat so every grain carries spice
              without heaviness.
            </p>
          </div>

          <div className="rounded-3xl border border-[#EFE7DA] bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#EA580C]">
              <Award className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#1C1917]">
              Charcoal &amp; Wok Mastery
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
              From flaky Lachha Parathas paired with Chicken Chaap to fiery
              wok-tossed Chilly Fish and Chicken Lollipop, both traditional and
              Indo-Chinese palates feel at home.
            </p>
          </div>

          <div className="rounded-3xl border border-[#EFE7DA] bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#EA580C]">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#1C1917]">
              Attentive Family Service
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
              Frequently praised by Raigarh guests for polite staff, tidy family
              seating, and prompt service even during busy Friday evenings.
            </p>
          </div>
        </div>
      </section>

      {/* Brand Identity System Showcase (Phase 1 Pitch Section) */}
      <section className="mt-16 rounded-3xl border border-[#EFE7DA] bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#F5EFE6] pb-6 md:flex-row md:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              <Palette className="h-3.5 w-3.5" />
              Visual Identity System
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1C1917]">
              Modern Heritage Design Language
            </h2>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-[#FFFBF5] px-4 py-2.5 border border-[#EFE7DA]">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F97316] text-white">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#1C1917]">Aamantran Crest</p>
              <p className="text-[11px] text-[#78716C]">
                Minimalist Saffron Emblem + Devanagari Script
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_SWATCHES.map((swatch) => (
            <div
              key={swatch.hex}
              className="flex items-center gap-3 rounded-2xl border border-[#EFE7DA] bg-[#FFFBF5] p-3.5"
            >
              <span
                className="h-11 w-11 shrink-0 rounded-xl border border-black/10 shadow-inner"
                style={{ backgroundColor: swatch.hex }}
              />
              <div>
                <p className="text-xs font-bold text-[#1C1917]">{swatch.name}</p>
                <p className="font-mono text-[11px] text-[#78716C]">
                  {swatch.hex}
                </p>
                <p className="text-[10px] font-medium text-[#EA580C]">
                  {swatch.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Visit Us Card */}
      <section className="mt-14 rounded-3xl bg-[#1C1917] p-7 text-white sm:p-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#FDBA74]">
              Visit Aamantran Today
            </p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Chakradhar Nagar, Raigarh
            </h2>
            <div className="mt-4 space-y-2 text-xs text-stone-300">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#F97316]" />
                {RESTAURANT_INFO.address} ({RESTAURANT_INFO.plusCode})
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#F97316]" />
                {RESTAURANT_INFO.hours} · Peak vibe: Fri–Sun 7:00 PM – 10:30 PM
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#F97316]" />
                {RESTAURANT_INFO.phone}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={RESTAURANT_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white px-5 py-3 text-xs font-bold text-[#1C1917] transition hover:bg-[#FFF7ED]"
            >
              Get Google Directions
            </a>
            <Link
              href="/book"
              className="rounded-full bg-[#F97316] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#EA580C]"
            >
              Reserve a Table
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
