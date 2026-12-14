// The Sift portal guide: the page answers "how do I get there" directly,
// shows the confirmed record as a table, walks the wait with numbered steps,
// answers the questions, and names every source. No tool lives here — the
// guide's job is to be read once, checked against its record, and to hand
// the reader to the mob list while they wait.
import { inline } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { contentWords, renderContentSection } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

export default function PortalPage({ route, content, config }: NativeRouteProps) {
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
            image: section.id === "answer" ? content.hero : undefined,
            index,
          }),
        )}
        <div className="closing-row">
          <a className="text-action" href="/mobs/">
            {t.closingPortalWait}
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
