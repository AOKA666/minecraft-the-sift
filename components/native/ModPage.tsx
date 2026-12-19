// The Sift mod page: the page answers "is The Sift a mod and how do I
// install it" head-on — the straight answer, the launcher steps, the safe
// route for community mods and datapacks, the loader questions kept
// confirmed/community-only, and the FAQ. Same family as the portal and
// dimension guides; no tool of its own, no sign-in, no price.
import { inline } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { formatDate } from "@/lib/format";
import { FaqSection, contentWords, renderContentSection } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

export default function ModPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);
  // The page promises a "last updated" stamp; the schema's dateModified is its source.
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
          <a className="text-action" href="/guides/sift-mc/">
            Sift MC explained: meaning and status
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
