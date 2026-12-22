// The Sift update page: what changed and when, as a dated ledger with each
// announcement sourced, then the questions and the sources. The page's own
// tool is the ledger itself; the closing action returns to it.
import { inline } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { FaqSection, contentWords, renderContentSection } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

export default function UpdatePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);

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
          renderContentSection(section, { content, words, locale, index }),
        )}
        {content.faq?.length ? <FaqSection id="faq" title={t.faqHeading} items={content.faq} /> : null}
        <div className="closing-row">
          <a className="text-action" href="#changelog">
            {t.closingCheckChangelog}
          </a>
          <a className="text-action" href="/mod/">
            Is The Sift a mod? Install guide
          </a>
          <a className="text-action" href="/guides/sift-mc/">
            sift mc
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
