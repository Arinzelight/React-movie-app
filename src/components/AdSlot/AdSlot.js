"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { AD_SLOTS, SHOW_AD_PLACEHOLDERS, SITE } from "@/config/config";
import "./AdSlot.css";

const SIZES = {
  leaderboard: { minHeight: 90, label: "728 × 90 / responsive" },
  inFeed: { minHeight: 120, label: "In-feed / responsive" },
  inContent: { minHeight: 250, label: "In-article / responsive" },
  sidebar: { minHeight: 250, label: "300 × 250" },
  sidebarSticky: { minHeight: 600, label: "300 × 600" },
};

/**
 * One AdSense ad unit. Renders a real <ins class="adsbygoogle"> once
 * NEXT_PUBLIC_ADSENSE_CLIENT and the slot id are set; until then a labelled
 * placeholder in development (or when NEXT_PUBLIC_SHOW_AD_PLACEHOLDERS=true),
 * otherwise nothing.
 *
 * AdSense policy: keep ads clearly labelled and away from download/play
 * buttons, so they can't be mistaken for site controls.
 */
function AdUnit({ position, slotId, className }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current || ref.current.dataset.adsbygoogleStatus) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense not loaded (ad blocker, consent not given): leave it empty.
    }
  }, []);

  return (
    <aside
      className={`adSlot adSlot--${position} ${className}`}
      aria-label="Advertisement"
    >
      <span className="adSlot__label">Advertisement</span>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block", minHeight: SIZES[position].minHeight }}
        data-ad-client={SITE.adsenseClient}
        data-ad-slot={slotId}
        data-ad-format={position.startsWith("sidebar") ? "rectangle" : "auto"}
        data-full-width-responsive="true"
      />
    </aside>
  );
}

export default function AdSlot({ position = "inContent", className = "" }) {
  const pathname = usePathname();
  const slotId = AD_SLOTS[position];
  const size = SIZES[position] || SIZES.inContent;

  if (SITE.adsenseClient && slotId) {
    // Remount per page so AdSense fills a fresh unit after client navigation.
    return (
      <AdUnit
        key={pathname}
        position={position}
        slotId={slotId}
        className={className}
      />
    );
  }
  if (!SHOW_AD_PLACEHOLDERS) return null;

  return (
    <aside
      className={`adSlot adSlot--${position} adSlot--placeholder ${className}`}
      aria-hidden="true"
    >
      <span className="adSlot__label">Advertisement</span>
      <div className="adSlot__box" style={{ minHeight: size.minHeight }}>
        Ad space · {size.label}
      </div>
    </aside>
  );
}
