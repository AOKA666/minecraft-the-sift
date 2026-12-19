// The Sift dimension page: the page answers "what is the Sift dimension"
// head-on — the confirmed record as a table, the unknowns kept visibly
// community-only, and each area of the record handed to its own page of
// record. Same family as the portal and mobs guides; no tool of its own.
import { inline } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { FaqSection, contentWords, renderContentSection } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

export default function DimensionPage({ route, content, config }: NativeRouteProps) {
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
            index,
            seenDates,
          }),
        )}
        {content.faq?.length ? <FaqSection id="faq" title={t.faqHeading} items={content.faq} /> : null}
        <div className="closing-row">
          <a className="text-action" href="/#overview-tables">
            Open the Sift lookup
          </a>
          <a className="text-action" href="/portal/">
            Read the portal guide
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
