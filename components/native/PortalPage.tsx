// The Sift portal guide: the page answers "how do I get there" directly,
// hands the reader straight to the site's Sift lookup tool (top of page, and
// linked from every section that discusses a material's status), shows the
// confirmed record as a table, separates official from community claims,
// walks the wait, flags fake tutorials, answers the questions, and names
// every source with its check date. No paywall, no price — the guide is free
// to read and the lookup runs in the browser.
import { inline } from "@/components/Layout";
import { GameLinks } from "./GuidePage";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { contentWords, renderContentSection } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

type SectionView = NativeRouteProps["content"]["sections"][number];

export default function PortalPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);
  // One "last checked" date said once per page, under the first table that carries it.
  const seenDates = new Set<string>();

  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main" tabIndex={-1}>
        <div className="page-hero-shell">
          <div className="page-hero">
            <h1 className="display-line">{content.h1}</h1>
            <p className="hero-intro">{inline(content.heroText)}</p>
            <GameLinks />
            {content.ctas?.length ? (
              <div className="cta-row">
                {content.ctas.map((cta, ctaIndex) => (
                  <a key={cta.href} className={ctaIndex === 0 ? "btn btn-primary" : "btn btn-secondary"} href={cta.href}>
                    {cta.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        {content.sections.map((section, index) =>
          renderContentSection(section, {
            content,
            words,
            locale,
            image: section.id === "answer" ? content.hero : undefined,
            index,
            seenDates,
          }),
        )}
        <div className="closing-row">
          <a className="text-action" href="/#overview-tables">
            Open the Sift lookup
          </a>
          <a className="text-action" href="/mobs/">
            {t.closingPortalWait}
          </a>
          <a className="text-action" href="/dimension/">
            The Sift dimension overview
          </a>
          <a className="text-action" href="/guides/sift-mc/">
            Sift MC explained: meaning and status
          </a>
          <a className="text-action" href="/mod/">
            Is The Sift a mod? Install guide
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
