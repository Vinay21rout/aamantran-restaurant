import Link from "next/link";
import { MapPin, Phone, Clock, MessageCircle, UtensilsCrossed } from "lucide-react";
import { RESTAURANT_INFO } from "@/data/aamantran";

export function Footer() {
  return (
    <footer className="no-print border-t border-[#EFE7DA] bg-[#FFFBF5]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Navigate */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F97316] text-white">
                <UtensilsCrossed className="h-3.5 w-3.5" />
              </span>
              <span className="text-sm font-bold text-[#1C1917]">
                {RESTAURANT_INFO.shortName}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#78716C] mb-4">
              {RESTAURANT_INFO.hindiName} · Chakradhar Nagar&apos;s cherished family
              dining &amp; biryani destination.
            </p>
            <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#1C1917]">
              Navigate
            </h4>
            <ul className="space-y-2 text-xs text-[#57534E]">
              <li>
                <Link href="/" className="hover:text-[#EA580C]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/menu" className="hover:text-[#EA580C]">
                  Digital Menu
                </Link>
              </li>
              <li>
                <Link href="/kitchen-lab" className="hover:text-[#EA580C]">
                  Chef&apos;s Secret Lab (Game)
                </Link>
              </li>
              <li>
                <Link href="/story" className="hover:text-[#EA580C]">
                  Our Heritage
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-[#EA580C]">
                  Book a Table
                </Link>
              </li>
            </ul>
          </div>

          {/* Menu Highlights */}
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#1C1917]">
              Signature Menu
            </h4>
            <ul className="space-y-2 text-xs text-[#57534E]">
              <li>
                <Link href="/menu?category=Biryani" className="hover:text-[#EA580C]">
                  Hyderabadi Chicken Dum Biryani
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=Curries%20%26%20Mains"
                  className="hover:text-[#EA580C]"
                >
                  Chicken Chaap &amp; Lachha Paratha
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=Indo-Chinese"
                  className="hover:text-[#EA580C]"
                >
                  Crispy Chicken Lollipop
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=Curries%20%26%20Mains"
                  className="hover:text-[#EA580C]"
                >
                  Old Delhi Butter Chicken
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=Indo-Chinese"
                  className="hover:text-[#EA580C]"
                >
                  Wok-Tossed Chilly Fish
                </Link>
              </li>
            </ul>
          </div>

          {/* Dining & Hours */}
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#1C1917]">
              Visit &amp; Hours
            </h4>
            <ul className="space-y-3 text-xs text-[#57534E]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F97316]" />
                <span>{RESTAURANT_INFO.address}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F97316]" />
                <span>{RESTAURANT_INFO.hours}</span>
              </li>
              <li className="flex flex-wrap gap-1.5 pt-1">
                {RESTAURANT_INFO.services.map((service) => (
                  <span
                    key={service}
                    className="rounded-full border border-[#E7DEC8] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#44403C]"
                  >
                    {service}
                  </span>
                ))}
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#1C1917]">
              Contact
            </h4>
            <ul className="space-y-3 text-xs text-[#57534E]">
              <li>
                <a
                  href={RESTAURANT_INFO.phoneHref}
                  className="inline-flex items-center gap-2 font-medium text-[#1C1917] hover:text-[#EA580C]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#F97316]" />
                  {RESTAURANT_INFO.phone}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
                    "Namaste Aamantran! I would like to enquire about dining / table booking."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-3.5 py-2 text-[11px] font-semibold text-white transition hover:bg-[#292524]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#F97316]" />
                  WhatsApp Enquiry
                </a>
              </li>
              <li>
                <a
                  href={RESTAURANT_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-[11px] font-semibold text-[#EA580C] underline-offset-4 hover:underline"
                >
                  Open in Google Maps ({RESTAURANT_INFO.plusCode}) →
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#EFE7DA] pt-6 text-[11px] text-[#78716C] sm:flex-row">
          <p>
            © 2026 {RESTAURANT_INFO.name}, Raigarh. All rights
            reserved.
          </p>
          <p>
            {RESTAURANT_INFO.rating}★ ({RESTAURANT_INFO.reviewCount.toLocaleString("en-IN")}{" "}
            Google Reviews) · {RESTAURANT_INFO.priceRange}
          </p>
        </div>
      </div>
    </footer>
  );
}
