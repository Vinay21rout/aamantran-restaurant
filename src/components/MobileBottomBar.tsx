"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ChefHat,
  Home,
  QrCode,
  UtensilsCrossed,
} from "lucide-react";

const MOBILE_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/kitchen-lab", label: "Chef Lab", icon: ChefHat },
  { href: "/menu?link=1", label: "Table QR", icon: QrCode },
  { href: "/book", label: "Reserve", icon: CalendarCheck },
];

export function MobileBottomBar() {
  const pathname = usePathname();

  // Hide customer bottom nav on private staff desk
  if (pathname?.startsWith("/aamantran-staff-desk-94k")) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-[#EFE7DA] bg-[#FFFBF5]/95 px-2 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const isTableShortcut = item.href.includes("table=");
          const active =
            item.href === "/"
              ? pathname === "/"
              : !isTableShortcut && pathname?.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-semibold transition ${
                active
                  ? "bg-[#FFF7ED] text-[#EA580C]"
                  : "text-[#57534E] active:bg-[#F7F1E8]"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  active ? "text-[#EA580C]" : "text-[#44403C]"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
