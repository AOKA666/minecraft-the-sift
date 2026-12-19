// The "sift mc" explainer: the plain-language answer to the abbreviated
// search — what The Sift means, its confirmed status with the checked table,
// how to follow it and how to verify a claim with the home page's checker.
// Same family as the portal and mod guides; content only, no new tool.
import { inline } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { formatDate } from "@/lib/format";
import { FaqSection, contentWords, renderContentSection } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

export default function GuidesSiftMcPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);
  const lastUpdated = (content.schema as { dateModified?: string } | undefined)?.dateModified;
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
            {lastUpdated ? (
              <p className="table-note">
                {t.pageLastUpdated}{" "}
                <time dateTime={lastUpdated}>{formatDate(lastUpdated, locale)}</time>
              </p>
            ) : null}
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
          <a className="text-action" href="/portal/">
            Read the portal guide
          </a>
          <a className="text-action" href="/mod/">
            Is The Sift a mod? Install guide
          </a>
          <a className="text-action" href="/update/">
            {t.closingPortalWait}
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
