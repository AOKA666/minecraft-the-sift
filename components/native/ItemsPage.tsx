// The Sift items page: a guide to the item record — the page teaches the
// task, shows the full record table, the wiki directory, the questions and
// the sources, and hands the reader to the lookup tool on its own page
// (home), so the tool lives in one place.
import { inline } from "@/components/Layout";
import { formatDate } from "@/lib/format";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { FaqSection, contentWords, renderContentSection } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

export default function ItemsPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);
  const table = content.sections.find((section) => section.table)?.table;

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
            ctas: section.id === "answer" ? content.ctas : undefined,
            stamp: table?.lastCheckedAt ? formatDate(table.lastCheckedAt, locale) : undefined,
            index,
          }),
        )}
        {content.faq?.length ? <FaqSection id="faq" title={t.faqHeading} items={content.faq} /> : null}
        <div className="closing-row">
          <a className="text-action" href="/#overview-tables">
            {t.closingSearchSift}
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
