"use client";

import { Camera, ExternalLink, Heart, Star, X } from "lucide-react";
import { GOOGLE_REVIEW_LINKS } from "@/config/site";

interface GoogleReviewPromptProps {
  contextLabel?: string;
  onDismiss?: () => void;
}

export function GoogleReviewPrompt({
  contextLabel = "Thank you for dining with Aamantran!",
  onDismiss,
}: GoogleReviewPromptProps) {
  return (
    <div className="relative rounded-3xl border border-[#FED7AA] bg-gradient-to-br from-[#FFFBF5] via-[#FFF7ED] to-[#FDE6D4]/50 p-5 shadow-sm sm:p-6">
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss review invitation"
          className="absolute right-3.5 top-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-[#78716C] hover:text-[#1C1917]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F97316] text-white shadow-sm">
            <Heart className="h-5 w-5 fill-white" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
              {contextLabel}
            </p>
            <h3 className="font-editorial text-xl font-bold text-[#1C1917] sm:text-2xl">
              Share a Google Review &amp; Food Photo!
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
              Snap a picture of your biryani, tandoori platter, or family table
              moment and share your experience with Raigarh — no website sign-up
              needed.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 sm:shrink-0">
          <a
            href={GOOGLE_REVIEW_LINKS.reviewAndPhotoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#EA580C]"
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            Post Google Review
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={GOOGLE_REVIEW_LINKS.reviewAndPhotoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#E7DEC8] bg-white px-4 py-2 text-xs font-bold text-[#1C1917] transition hover:border-[#F97316]"
          >
            <Camera className="h-3.5 w-3.5 text-[#EA580C]" />
            Add Dish Photo
          </a>
        </div>
      </div>
    </div>
  );
}
