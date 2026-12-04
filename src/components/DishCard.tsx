"use client";

import Image from "next/image";
import { Flame, Plus, Sparkles } from "lucide-react";
import { MenuItem } from "@/types/restaurant";

interface DishCardProps {
  item: MenuItem;
  onAddToTray?: (item: MenuItem) => void;
  quantityInTray?: number;
}

export function DishCard({ item, onAddToTray, quantityInTray = 0 }: DishCardProps) {
  const isVeg = item.dietary === "veg";

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-[#EFE7DA] bg-white shadow-[0_6px_24px_-12px_rgba(28,25,23,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_32px_-12px_rgba(28,25,23,0.18)] ${
        !item.available ? "opacity-75" : ""
      }`}
    >
      {/* Image Header */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7F1E8]">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top-left subtle tag */}
        {item.tags[0] && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#1C1917] shadow-sm backdrop-blur-sm">
            {item.tags[0] === "Spicy" ? (
              <Flame className="h-3 w-3 text-[#EA580C]" />
            ) : (
              <Sparkles className="h-3 w-3 text-[#F97316]" />
            )}
            {item.tags[0]}
          </span>
        )}

        {/* Top-right Veg / Non-Veg Indian Standard Badge (matches screenshot corner badge) */}
        <span
          title={isVeg ? "Vegetarian" : "Non-Vegetarian"}
          className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-md bg-white/95 shadow-sm"
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-[3px] border-[1.5px] ${
              isVeg ? "border-emerald-600" : "border-rose-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isVeg ? "bg-emerald-600" : "bg-rose-700"
              }`}
            />
          </span>
        </span>

        {!item.available && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1C1917]">
              Currently Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#EA580C]">
              {item.category}
            </p>
            <h3 className="mt-0.5 text-[17px] font-bold leading-snug text-[#1C1917]">
              {item.name}
            </h3>
          </div>
          <span className="shrink-0 rounded-full bg-[#FFF7ED] px-2.5 py-1 text-sm font-bold text-[#EA580C]">
            ₹{item.price}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[#57534E]">
          {item.description}
        </p>

        {/* Bottom row */}
        <div className="mt-4 flex items-center justify-between border-t border-[#F5EFE6] pt-3">
          <div className="flex items-center gap-1.5 text-[11px] text-[#78716C]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                item.available ? "bg-emerald-500" : "bg-stone-400"
              }`}
            />
            {item.available
              ? item.prepNote ?? "Freshly prepared"
              : "Unavailable today"}
          </div>

          {onAddToTray && (
            <button
              type="button"
              disabled={!item.available}
              onClick={() => onAddToTray(item)}
              className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:bg-stone-300"
            >
              <Plus className="h-3 w-3" />
              {quantityInTray > 0 ? `Added (${quantityInTray})` : "Add"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
