"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  ChefHat,
  ChevronRight,
  Clock,
  Flame,
  Heart,
  MapPin,
  MessageCircle,
  Play,
  QrCode,
  Quote,
  Sparkles,
  Star,
  Utensils,
  X,
} from "lucide-react";
import { DishCard } from "@/components/DishCard";
import {
  INITIAL_MENU_ITEMS,
  RESTAURANT_INFO,
  REVIEWS,
} from "@/data/aamantran";
import { MenuCategory, MenuItem } from "@/types/restaurant";

const HERO_CATEGORIES: Array<"All" | MenuCategory> = [
  "All",
  "Biryani",
  "Curries & Mains",
  "Indo-Chinese",
  "Tandoori & Kebabs",
];

const MOBILE_FLOATING_DISHES = [
  {
    src: "/images/dish-chicken-lollipop.jpg",
    label: "Chicken Lollipop",
    badge: "Crispy",
    anim: "animate-float-slow",
  },
  {
    src: "/images/dish-chicken-chaap.jpg",
    label: "Chicken Chaap",
    badge: "Signature",
    anim: "animate-float-pill",
  },
  {
    src: "/images/dish-butter-chicken.jpg",
    label: "Butter Chicken",
    badge: "Classic",
    anim: "animate-float-reverse",
  },
];

export function HomeShowcase() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [activeCategory, setActiveCategory] = useState<"All" | MenuCategory>(
    "All"
  );
  const [storyModalOpen, setStoryModalOpen] = useState(false);

  useEffect(() => {
    fetch("/api/menu")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.items && Array.isArray(data.items)) {
          setMenuItems(data.items);
        }
      })
      .catch(() => {
        // Fallback to initial seeded menu cleanly
      });
  }, []);

  const displayedDishes = useMemo(() => {
    const filtered =
      activeCategory === "All"
        ? menuItems.filter((item) => item.isFeatured)
        : menuItems.filter((item) => item.category === activeCategory);
    return filtered.slice(0, 6);
  }, [menuItems, activeCategory]);

  return (
    <div className="overflow-x-hidden">
      {/* ============================================================
          SECTION 1: ANIMATED HERO WITH FLOATING FOOD & AAMANTRAN QUOTE
      ============================================================ */}
      <section className="relative mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-14">
        {/* Soft Warm Ambient Glows */}
        <div className="pointer-events-none absolute left-1/2 top-8 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-[#F97316]/10 blur-3xl sm:h-96 sm:w-96" />

        {/* Desktop Floating Dish 1 (Top Left) */}
        <div className="animate-float-slow pointer-events-none absolute left-3 top-10 hidden lg:block">
          <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-lg">
            <Image
              src="/images/dish-chicken-lollipop.jpg"
              alt="Crispy Chicken Lollipop"
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
          <span className="absolute -bottom-2 -right-2 flex h-7 items-center gap-0.5 rounded-full bg-purple-600 px-2 text-[10px] font-bold text-white shadow">
            ★ 3.9
          </span>
        </div>

        {/* Desktop Floating Dish 2 (Bottom Left near Showcase) */}
        <div className="animate-float-reverse pointer-events-none absolute left-6 top-64 hidden xl:block">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-lg">
            <Image
              src="/images/dish-butter-chicken.jpg"
              alt="Old Delhi Butter Chicken"
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#1C1917] shadow-sm ring-1 ring-[#EFE7DA]">
            <Flame className="h-3 w-3 text-[#F97316]" />
            Makhani
          </span>
        </div>

        {/* Desktop Floating Dish 3 (Top Right) */}
        <div className="animate-float-reverse pointer-events-none absolute right-3 top-12 hidden lg:block">
          <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-lg">
            <Image
              src="/images/dish-chicken-chaap.jpg"
              alt="Chicken Chaap with Lachha Paratha"
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
          <span className="absolute -left-2 -top-2 flex h-7 items-center justify-center rounded-full bg-[#F97316] px-2 text-[10px] font-bold text-white shadow">
            ₹200+
          </span>
        </div>

        {/* Desktop Floating Dish 4 (Bottom Right near Showcase) */}
        <div className="animate-float-slow pointer-events-none absolute right-6 top-64 hidden xl:block">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-lg">
            <Image
              src="/images/dish-paneer-tikka.jpg"
              alt="Smoky Paneer Tikka Masala"
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 shadow-sm ring-1 ring-emerald-200">
            ● Pure Veg
          </span>
        </div>

        {/* Center Hero Copy & Restaurant Name Quote */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="animate-fade-up mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#EA580C] shadow-xs">
            <ChefHat className="h-3.5 w-3.5" />
            <span>आमंत्रण · An Invitation to Every Table</span>
          </div>

          <h1 className="animate-fade-up-delay-1 text-4xl font-extrabold tracking-tight text-[#1C1917] sm:text-5xl md:text-[54px] md:leading-[1.08]">
            Savor the Taste of
            <span className="block bg-gradient-to-r from-[#1C1917] via-[#EA580C] to-[#1C1917] bg-clip-text text-transparent">
              Aamantran.
            </span>
          </h1>

          {/* Signature Quote Inspired by "Aamantran" */}
          <div className="animate-fade-up-delay-1 mx-auto mt-4 max-w-xl rounded-2xl border border-[#EFE7DA] bg-white/80 px-4 py-3 shadow-xs backdrop-blur-xs">
            <p className="font-editorial flex items-center justify-center gap-2 text-lg font-semibold italic text-[#1C1917] sm:text-xl">
              <Quote className="h-4 w-4 shrink-0 text-[#F97316]" />
              <span>
                &ldquo;Aamantran — Where every spice carries a warm invitation,
                and every table feels like home.&rdquo;
              </span>
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#78716C]">
              स्वाद भी, अपनापन भी · Chakradhar Nagar, Raigarh
            </p>
          </div>

          <div className="animate-fade-up-delay-2 mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/menu"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#F97316]/25 transition hover:-translate-y-0.5 hover:bg-[#EA580C] sm:w-auto"
            >
              Explore Menu
              <ChevronRight className="h-4 w-4" />
            </Link>
            <Link
              href="/book"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full border border-[#E7DEC8] bg-white px-6 py-3 text-sm font-semibold text-[#1C1917] transition hover:-translate-y-0.5 hover:border-[#1C1917] sm:w-auto"
            >
              <CalendarCheck className="h-4 w-4 text-[#F97316]" />
              Reserve a Table
            </Link>
          </div>

          {/* Quick Trust Line */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium text-[#78716C]">
            <span className="inline-flex items-center gap-1 text-[#1C1917]">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <strong>{RESTAURANT_INFO.rating}</strong> (
              {RESTAURANT_INFO.reviewCount.toLocaleString("en-IN")}+ Google
              Reviews)
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
              Chakradhar Nagar, Raigarh
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#F97316]" />
              Closes 11:30 PM
            </span>
          </div>

          {/* Mobile & Tablet Floating Food Mini-Collage (visible < lg) */}
          <div className="mt-7 grid grid-cols-3 gap-3 lg:hidden">
            {MOBILE_FLOATING_DISHES.map((dish) => (
              <Link
                key={dish.label}
                href="/menu"
                className={`${dish.anim} group relative overflow-hidden rounded-2xl border-2 border-white bg-white p-1 shadow-md`}
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl">
                  <Image
                    src={dish.src}
                    alt={dish.label}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                  <span className="absolute right-1.5 top-1.5 rounded-full bg-black/65 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur-xs">
                    {dish.badge}
                  </span>
                </div>
                <p className="mt-1 truncate px-1 pb-0.5 text-[10px] font-bold text-[#1C1917]">
                  {dish.label}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Large Centered Rounded Hero Showcase Card with Floating Corner Pills */}
        <div className="relative mx-auto mt-8 max-w-4xl sm:mt-10">
          {/* Floating Flavor Badges overlapping outer corners on sm+ */}
          <div className="animate-float-pill pointer-events-none absolute -left-3 -top-3 z-20 hidden items-center gap-1.5 rounded-full border border-[#EFE7DA] bg-white px-3.5 py-1.5 text-xs font-bold text-[#1C1917] shadow-md sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-[#F97316]" />
            Slow-Sealed Dum Handi
          </div>
          <div className="animate-float-pill pointer-events-none absolute -right-3 -top-3 z-20 hidden items-center gap-1.5 rounded-full bg-[#1C1917] px-3.5 py-1.5 text-xs font-bold text-white shadow-md sm:inline-flex">
            🔥 Fresh Charcoal Tandoor
          </div>

          <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-[24px] border border-[#EFE7DA] bg-[#1C1917] shadow-[0_24px_60px_-20px_rgba(28,25,23,0.28)] sm:aspect-[16/9] sm:rounded-[28px]">
            <Image
              src="/images/hero-biryani.jpg"
              alt="Aamantran Royal Hyderabadi Chicken Dum Biryani"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 900px"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

            {/* Center Interactive Play / Kitchen Story Trigger with Soft Ping Ring */}
            <button
              type="button"
              onClick={() => setStoryModalOpen(true)}
              aria-label="Open Aamantran Kitchen Story"
              className="absolute left-1/2 top-[38%] z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#1C1917] shadow-xl transition hover:scale-110 hover:bg-white sm:top-1/2 sm:h-16 sm:w-16"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-white/40" />
              <Play className="relative ml-0.5 h-5 w-5 fill-[#1C1917] sm:h-6 sm:w-6" />
            </button>

            {/* Bottom Caption Bar inside Showcase */}
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2.5 sm:bottom-6 sm:left-6 sm:right-6">
              <div className="rounded-2xl bg-black/60 px-3.5 py-2 text-white backdrop-blur-md sm:px-4 sm:py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#FDBA74] sm:text-[11px]">
                  House Specialty · ₹200–1,000 per person
                </p>
                <p className="text-xs font-bold sm:text-base">
                  Hyderabadi Dum Biryani &amp; Charcoal Tandoor
                </p>
              </div>
              <Link
                href="/menu?link=1"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-[11px] font-semibold text-[#1C1917] shadow-md backdrop-blur-sm transition hover:bg-[#FFF7ED] hover:text-[#EA580C] sm:text-xs"
              >
                <QrCode className="h-3.5 w-3.5 text-[#F97316]" />
                Verify Table Code
              </Link>
            </div>
          </div>
        </div>

        {/* New Visitor 3-Step Friendly Guide */}
        <div className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-3">
          <Link
            href="/menu"
            className="flex items-start gap-3 rounded-2xl border border-[#EFE7DA] bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-[#F97316] hover:shadow-md"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF7ED] text-xs font-extrabold text-[#EA580C]">
              1
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#1C1917]">
                Browse Smart Menu
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#57534E]">
                Filter Veg / Non-Veg &amp; spice levels in seconds.
              </p>
            </div>
          </Link>
          <Link
            href="/kitchen-lab"
            className="flex items-start gap-3 rounded-2xl border border-[#EFE7DA] bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-[#F97316] hover:shadow-md"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF7ED] text-xs font-extrabold text-[#EA580C]">
              2
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#1C1917]">
                Play Chef&apos;s Secret Lab
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#57534E]">
                Invent a unique custom dish with live kitchen cooking drama.
              </p>
            </div>
          </Link>
          <Link
            href="/book"
            className="flex items-start gap-3 rounded-2xl border border-[#EFE7DA] bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-[#F97316] hover:shadow-md"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF7ED] text-xs font-extrabold text-[#EA580C]">
              3
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#1C1917]">
                Reserve Without Waiting
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#57534E]">
                Book free in 30 sec &amp; track live confirmation online.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: OUR SIGNATURE DISHES
      ============================================================ */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
            <Utensils className="h-4 w-4" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#1C1917] sm:text-4xl">
            Our Signature Dishes
          </h2>
          <p className="mt-2.5 text-sm text-[#57534E]">
            Guest favorites from over 2,380 reviews in Raigarh — crafted fresh to
            order with balanced spices and generous portions.
          </p>
        </div>

        {/* Category Filter Pills (Swipeable on mobile, centered on desktop) */}
        <div className="no-scrollbar mt-7 flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center">
          {HERO_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#1C1917] text-white shadow-sm"
                    : "border border-[#E7DEC8] bg-white text-[#44403C] hover:border-[#1C1917]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* 3-Column Card Grid */}
        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedDishes.map((dish) => (
            <DishCard key={dish.id} item={dish} />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-center">
          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1C1917] bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white"
          >
            View Complete Digital Menu ({menuItems.length} Dishes)
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/kitchen-lab"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FFF7ED] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#EA580C] ring-1 ring-[#FED7AA] transition hover:bg-[#FFEDD5]"
          >
            <ChefHat className="h-4 w-4" />
            Play Chef&apos;s Secret Lab Game
          </Link>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: A FEAST FOR YOUR EYES (Editorial Bento Ambience)
      ============================================================ */}
      <section className="border-y border-[#EFE7DA] bg-white/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Ambience &amp; Craft
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#1C1917] sm:text-4xl">
              A Feast for Your Eyes
            </h2>
            <p className="mt-2.5 text-sm text-[#57534E]">
              Warm brass-lit family tables, aromatic dum handis, and attentive
              hospitality right in the heart of Chakradhar Nagar.
            </p>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-12">
            <div className="group relative aspect-[16/10] overflow-hidden rounded-3xl border border-[#EFE7DA] md:col-span-7 md:aspect-auto md:min-h-[340px]">
              <Image
                src="/images/ambience-dining.jpg"
                alt="Aamantran Restaurant Dining Room"
                fill
                sizes="(max-width: 768px) 100vw, 60vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute bottom-4 left-4 rounded-2xl bg-black/55 px-4 py-2.5 text-white backdrop-blur-md">
                <p className="text-xs font-semibold text-[#FDBA74]">
                  Warm Family Dining
                </p>
                <p className="text-sm font-bold">
                  Cozy Seating for Couples, Families &amp; Celebrations
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 md:col-span-5">
              <div className="group relative aspect-[3/4] overflow-hidden rounded-3xl border border-[#EFE7DA]">
                <Image
                  src="/images/dish-butter-chicken.jpg"
                  alt="Old Delhi Butter Chicken"
                  fill
                  sizes="(max-width: 768px) 50vw, 22vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 p-3 text-white">
                  <p className="text-xs font-bold">Butter Chicken &amp; Naan</p>
                </div>
              </div>
              <div className="group relative aspect-[3/4] overflow-hidden rounded-3xl border border-[#EFE7DA]">
                <Image
                  src="/images/dish-chilly-fish.jpg"
                  alt="Wok-Tossed Chilly Fish"
                  fill
                  sizes="(max-width: 768px) 50vw, 22vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 p-3 text-white">
                  <p className="text-xs font-bold">Wok-Tossed Chilly Fish</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#EFE7DA] bg-[#FFFBF5] p-5 transition hover:-translate-y-0.5 hover:shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                01 · Dum Tradition
              </p>
              <h3 className="mt-1 text-base font-bold text-[#1C1917]">
                Slow-Sealed Aroma
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                Every handi of biryani is sealed with aged basmati, saffron, and
                hand-ground whole spices for signature richness.
              </p>
            </div>
            <div className="rounded-2xl border border-[#EFE7DA] bg-[#FFFBF5] p-5 transition hover:-translate-y-0.5 hover:shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                02 · Balanced Value
              </p>
              <h3 className="mt-1 text-base font-bold text-[#1C1917]">
                Starting ₹200 per Dish
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                Generous portions crafted for both quick weekday lunches and
                special weekend family dinners in Raigarh.
              </p>
            </div>
            <div className="rounded-2xl border border-[#EFE7DA] bg-[#FFFBF5] p-5 transition hover:-translate-y-0.5 hover:shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                03 · Smart Dining
              </p>
              <h3 className="mt-1 text-base font-bold text-[#1C1917]">
                Dine-In, Drive-Through &amp; QR
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                Scan table QR codes for instant menu &amp; assistance, or reserve
                your table online before arriving.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: THEY LOVE US
      ============================================================ */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-500">
            <Heart className="h-5 w-5 fill-rose-500" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#1C1917] sm:text-4xl">
            They Love Us
          </h2>
          <p className="mt-2.5 text-sm text-[#57534E]">
            Rated{" "}
            <strong className="text-[#1C1917]">
              {RESTAURANT_INFO.rating}★ across{" "}
              {RESTAURANT_INFO.reviewCount.toLocaleString("en-IN")}+ Google
              reviews
            </strong>{" "}
            for polite service, quality portions, and inviting ambiance.
          </p>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEWS.map((review) => (
            <article
              key={review.id}
              className={`flex flex-col justify-between rounded-2xl p-5 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-md ${review.bgClass}`}
            >
              <div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < review.rating
                          ? "fill-[#1C1917] text-[#1C1917]"
                          : "text-[#1C1917]/25"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-3 text-xs font-medium leading-relaxed text-[#1C1917]">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <div className="mt-5 border-t border-black/10 pt-3">
                <p className="text-xs font-bold text-[#1C1917]">
                  {review.author}
                </p>
                <p className="text-[11px] text-[#44403C]">{review.badge}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ============================================================
          SECTION 5: BOTTOM CTA BANNER WITH FLOATING FOOD CARDS
      ============================================================ */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[32px] border border-[#EFE7DA] bg-[#FFF7ED]/70 px-6 py-14 text-center sm:px-12">
          <div className="animate-float-slow pointer-events-none absolute -left-3 top-1/2 hidden -translate-y-1/2 md:block">
            <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-2 border-white shadow-md">
              <Image
                src="/images/dish-paneer-tikka.jpg"
                alt="Paneer Tikka Masala"
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="animate-float-reverse pointer-events-none absolute -right-3 top-1/2 hidden -translate-y-1/2 md:block">
            <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-2 border-white shadow-md">
              <Image
                src="/images/dish-veg-manchurian.jpg"
                alt="Veg Manchurian"
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="mx-auto max-w-xl">
            <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#EA580C] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Chakradhar Nagar · Open till 11:30 PM
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#1C1917] sm:text-4xl">
              Don&apos;t Wait — Reserve Your Table!
            </h2>
            <p className="mt-3 text-sm text-[#57534E]">
              Planning a family dinner, birthday celebration, or takeaway feast
              in Raigarh? Book your table online in 30 seconds or message us
              directly.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/book"
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#F97316]/25 transition hover:-translate-y-0.5 hover:bg-[#EA580C]"
              >
                Book a Table
                <ChevronRight className="h-4 w-4" />
              </Link>
              <a
                href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
                  "Namaste Aamantran! I would like to place an enquiry / order."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#E7DEC8] bg-white px-6 py-3 text-sm font-semibold text-[#1C1917] transition hover:-translate-y-0.5 hover:border-[#1C1917]"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                WhatsApp Order
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Kitchen Story Modal */}
      {storyModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Aamantran Kitchen Story"
        >
          <div className="relative w-full max-w-xl overflow-hidden rounded-3xl bg-[#FFFBF5] shadow-2xl">
            <button
              type="button"
              onClick={() => setStoryModalOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#1C1917] shadow"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="relative aspect-video w-full">
              <Image
                src="/images/ambience-dining.jpg"
                alt="Aamantran Dining Ambience"
                fill
                sizes="600px"
                className="object-cover"
              />
            </div>
            <div className="p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                आमंत्रण · An Invitation to Taste
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-[#1C1917]">
                From Our Handi to Your Family Table
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                Located in Chakradhar Nagar, Raigarh, Aamantran brings together
                slow-cooked Dum Biryani, charcoal-kissed kebabs, and crisp
                Indo-Chinese starters in a welcoming, family-friendly dining
                room.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link
                  href="/story"
                  onClick={() => setStoryModalOpen(false)}
                  className="rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#EA580C]"
                >
                  Read Full Heritage Story
                </Link>
                <Link
                  href="/menu"
                  onClick={() => setStoryModalOpen(false)}
                  className="rounded-full border border-[#E7DEC8] bg-white px-5 py-2.5 text-xs font-semibold text-[#1C1917]"
                >
                  Explore Menu
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
