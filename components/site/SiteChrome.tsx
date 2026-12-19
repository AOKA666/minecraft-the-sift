"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import type { Route, SiteConfig } from "@/lib/site-config";
import { uiStringsFor, formatMessage } from "@/lib/ui-strings";
import { SiteEvents } from "../SiteEvents";

/** The site's own chrome: the header (skip link, brand, nav, stamp, phone
 * menu) and the footer (groups from config, smallprint). Styled in
 * app/globals.css. Every page renders both, so <SiteEvents /> mounted here
 * watches every page exactly once. */
export function SiteHeader({
  config,
  route,
  currentPath,
}: {
  config: SiteConfig;
  route: Route;
  currentPath?: string;
}) {
  const t = uiStringsFor(config.language);
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const path = currentPath ?? pathname;
  const current = (href: string) => (path === href || path === href + "/" || (href !== "/" && (path.startsWith(href + "/") || path === href)) ? "page" : undefined);
  const groups = config.navGroups ?? [];
  return (
    <header className="site-header">
      <SiteEvents />
      <a className="skip-link" href="#main">
        {route.navLabel ? `${t.skipToContent} — ${route.navLabel}` : t.skipToContent}
      </a>
      {/* The skip link's target is each page's <main id="main" tabIndex={-1}>. */}
      <div className="wrap header-bar">
        <a className="brand" href="/" aria-label={config.brandName}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={config.brandLogo ?? undefined} alt="" width={30} height={30} />
          <span>{config.brandName}</span>
        </a>
        <nav className="header-nav" aria-label={t.navSectionsLabel}>
          {config.nav.map((item) => (
            <a key={item.href} className="nav-link" href={item.href} aria-current={current(item.href)}>
              {item.label}
            </a>
          ))}
          {groups.map((group) => (
            <details key={group.label} className="nav-drop">
              <summary>{group.label}</summary>
              <div className="nav-drop-menu">
                {group.items.map((link) => (
                  <a key={link.href} href={link.href}>
                    {link.label}
                  </a>
                ))}
              </div>
            </details>
          ))}
        </nav>
        <span className="stamp" data-checked="1">
          <span aria-hidden="true">✔</span> {t.checkedStamp}
        </span>
        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="menu-glyph" aria-hidden="true" />
          <span className="sr-only">{open ? t.menuClose : t.menuOpen}</span>
        </button>
      </div>
      {open && (
        <nav id="site-menu" className="site-drawer" aria-label={t.drawerLabel}>
          {config.nav.map((item) => (
            <a key={item.href} href={item.href} aria-current={current(item.href)} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
          {groups.map((group) => (
            <div key={group.label} className="drawer-group">
              <p className="drawer-head">{group.label}</p>
              {group.items.map((link) => (
                <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                  {link.label}
                </a>
              ))}
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  const t = uiStringsFor(config.language);
  const year = new Date().getFullYear();
  const groups = config.footerGroups ?? [];
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href="/" aria-label={config.brandName}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={config.brandLogo ?? undefined} alt="" width={30} height={30} />
              <span>{config.brandName}</span>
            </a>
            <p className="footer-note">{config.footerNote}</p>
          </div>
          {groups.map((group) => (
            <nav key={group.title} className="footer-col" aria-label={group.title}>
              <h2>{group.title}</h2>
              {group.links.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </nav>
          ))}
        </div>
        <p className="footer-smallprint">
          <span>{formatMessage(t.footerLegal, { year })}</span>
        </p>
      </div>
    </footer>
  );
}
