"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronRight, Menu, QrCode, UtensilsCrossed, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/kitchen-lab", label: "Chef Lab" },
  { href: "/story", label: "Story" },
  { href: "/book", label: "Reserve" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#EFE7DA]/80 bg-[#FFFBF5]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Left: Circular Saffron Emblem + Brand Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F97316] text-white shadow-sm transition-transform group-hover:scale-105">
            <UtensilsCrossed className="h-4 w-4" strokeWidth={2.3} />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-[17px] font-bold tracking-tight text-[#1C1917]">
              Aamantran
            </span>
            <span className="text-[10px] font-medium tracking-wider text-[#78716C]">
              आमंत्रण · RAIGARH
            </span>
          </div>
        </Link>

        {/* Center: Clean Editorial Nav Links */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "text-[#EA580C] font-semibold"
                    : "text-[#44403C] hover:text-[#1C1917]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Table QR Badge + Dark Pill CTA matching reference screenshot */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/menu?link=1"
            title="Verify your table using QR or 4-digit table code"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DEC8] bg-white px-3 py-1.5 text-xs font-semibold text-[#44403C] transition hover:border-[#F97316] hover:text-[#EA580C]"
          >
            <QrCode className="h-3.5 w-3.5 text-[#F97316]" />
            Table QR
          </Link>
          <Link
            href="/book"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#292524]"
          >
            Book Table
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DEC8] bg-white text-[#1C1917] md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#EFE7DA] bg-[#FFFBF5] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[#F97316]/10 text-[#EA580C] font-semibold"
                      : "text-[#44403C] hover:bg-[#F5EFE6]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-2 flex items-center gap-2">
              <Link
                href="/menu?link=1"
                onClick={() => setMobileOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E7DEC8] bg-white px-4 py-2.5 text-xs font-semibold text-[#1C1917]"
              >
                <QrCode className="h-3.5 w-3.5 text-[#F97316]" />
                Table QR
              </Link>
              <Link
                href="/book"
                onClick={() => setMobileOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2.5 text-xs font-semibold text-white"
              >
                Book Table
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
