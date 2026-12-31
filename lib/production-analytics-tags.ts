"use client";
// Site-owned production loader for third-party analytics tags the settings
// API does not supply (Shipsite manages no lib/site-config.json override for
// this site). Public tag IDs only; nothing more is provided or authorized.
// Mounted once from app/layout.tsx. Production only, independent of any
// settings API or database: the ID is kept in static site code. Behind the
// measurement kit's existing privacy gate (mayReport: mode "none" never
// loads, and aggregate mode honors Do Not Track / Global Privacy Control).
import { useEffect } from "react";
import { mayReport } from "./shipsite-events";

const GTM_ID = "GTM-PHHGB2SG";

function isProduction(): boolean {
  // Same production signal the measurement kit uses for vendor reporting.
  return process.env.NEXT_PUBLIC_BUILD_ENV === "production";
}

export function ProductionAnalyticsTags(): null {
  useEffect(() => {
    const w = window as any;
    if (!isProduction() || !mayReport() || w.__shipsiteGtmLoaded) return;
    w.__shipsiteGtmLoaded = true;
    // Google Tag Manager's standard snippet: dataLayer seed, then the
    // container loader injected with document.createElement("script").
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
    script.onerror = () => {
      // A blocked or failed vendor never breaks the page; allow a later retry
      // on the next mount (e.g. after consent changes in session mode).
      w.__shipsiteGtmLoaded = false;
    };
    document.head.appendChild(script);
  }, []);
  return null;
}
