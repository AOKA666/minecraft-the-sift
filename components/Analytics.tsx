"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

/**
 * The owner's measurement tags, from lib/site-config.json (key analyticsTags).
 * Renders nothing; on the production build only, appends each configured
 * vendor's tag to document.head. Every URL in this file is a vendor
 * bootstrap address or one read from analyticsTags — never a written id.
 */
export default function Analytics() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    const head = document.head;
    const addScript = (src: string, mode: "async" | "defer" = "async", attrs?: Record<string, string>) => {
      const script = document.createElement("script");
      script.src = src;
      if (mode === "async") script.async = true;
      else {
        script.defer = true;
        script.async = false; // a dynamically inserted script defaults to async
      }
      for (const [key, value] of Object.entries(attrs ?? {})) {
        script.setAttribute(key, value);
      }
      head.appendChild(script);
    };

    // The vendor bootstrap globals (typed locally; no global pollution).
    type VendorWindow = Window & {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
      clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    };
    const w = window as VendorWindow;

    // GA4
    if (tags.ga4) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function gtag() {
        w.dataLayer?.push(arguments);
      };
      w.gtag("js", new Date());
      w.gtag("config", tags.ga4);
      addScript(`https://www.googletagmanager.com/gtag/js?id=${tags.ga4}`, "async");
    }

    // Google Tag Manager
    if (tags.gtm) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer?.push({ "gtm.start": Date.now(), event: "gtm.js" });
      addScript(`https://www.googletagmanager.com/gtm.js?id=${tags.gtm}`, "async");
    }

    // Clarity
    if (tags.clarity) {
      w.clarity =
        w.clarity ||
        function clarity(...args: unknown[]) {
          const c = w.clarity as ((...a: unknown[]) => void) & { q?: unknown[] };
          c.q = c.q || [];
          c.q.push(args);
        };
      addScript(`https://www.clarity.ms/tag/${tags.clarity}`, "async");
    }

    // Cloudflare Web Analytics
    if (tags.cloudflare) {
      addScript("https://static.cloudflareinsights.com/beacon.min.js", "async", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible (script address and domain read from the config, never written)
    if (tags.plausible?.src) {
      addScript(tags.plausible.src, "defer", {
        "data-domain": tags.plausible.domain ?? "",
      });
    }
  }, []);

  return null;
}
