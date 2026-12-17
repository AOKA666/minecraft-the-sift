// The Sift mobs page: a guide to the mob record — the page teaches the task
// and hands the reader to the lookup tool on its own page (home), so the tool
// lives in one place.
import { inline } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { contentWords, renderContentSection } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

export default function MobsPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);
  // One "last checked" date said once per page, under the first table that carries it.
  const seenDates = new Set<string>();

  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
        <div className="page-hero-shell">
          <div className="page-hero">
            <h1 className="display-line">{content.h1}</h1>
            <p className="hero-intro">{inline(content.heroText)}</p>
            <div className="cta-row">
              <a className="btn btn-primary" href="/#overview-tables">
                {t.toolPageCta}
              </a>
            </div>
          </div>
        </div>
        {content.sections.map((section, index) =>
          renderContentSection(section, {
            content,
            words,
            locale,
            index,
            seenDates,
            // Bare point lists: their sections stay reading prose, so the
            // page's "On this page" index generates real jump anchors.
            barePoints: true,
          }),
        )}
        {content.ctas?.length ? (
          <div className="cta-row">
            {content.ctas.map((cta, ctaIndex) => (
              <a
                key={cta.href}
                className={ctaIndex === 0 ? "btn btn-primary" : "btn btn-secondary"}
                href={cta.href}
              >
                {cta.label}
              </a>
            ))}
          </div>
        ) : null}
        <div className="closing-row">
          <a className="text-action" href="/#overview-tables">
            {t.closingMobsLookup}
          </a>
          <a className="text-action" href="/dimension/">
            The Sift dimension overview
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
