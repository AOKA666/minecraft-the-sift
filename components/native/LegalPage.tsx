// Legal pages (privacy, terms, cookies): one readable document. The page
// answers with the policy's own words in a single reading column and ends by
// handing the reader to the contact form for anything the policy does not
// cover. No tool lives here.
import { inline } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { contentWords, renderContentSection } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

export default function LegalPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);

  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
        <div className="page-hero-shell">
          <div className="page-hero">
            <h1 className="display-line">{content.h1}</h1>
            {content.heroText ? <p className="hero-intro">{inline(content.heroText)}</p> : null}
          </div>
        </div>
        {content.sections.map((section, index) =>
          renderContentSection(section, { content, words, locale, index }),
        )}
        <div className="closing-row">
          <a className="text-action" href="/contact/">
            {route.path && route.path.startsWith("/terms") ? "Questions about these terms? Contact the team." : t.closingLegalContact}
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
