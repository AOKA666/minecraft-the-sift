// The Sift portal guide: the page answers "how do I get there" directly,
// hands the reader straight to the site's Sift lookup tool (top of page, and
// linked from every section that discusses a material's status), shows the
// confirmed record as a table, separates official from community claims,
// walks the wait, flags fake tutorials, answers the questions, and names
// every source with its check date. No paywall, no price — the guide is free
// to read and the lookup runs in the browser.
import { inline } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { contentWords, renderContentSection } from "./ContentSections";
import LookupTool, { type LookupDataset, type LookupLabels, type LookupRow } from "./LookupTool";
import type { NativeRouteProps } from "./registry";

type SectionView = NativeRouteProps["content"]["sections"][number];

function portalDataset(sections: SectionView[]): LookupDataset {
  const table = sections.find((section) => section.id === "materials")?.table;
  const rows = ((table?.rows ?? []) as unknown) as LookupRow[];
  const dates = rows
    .map((row) => row.observedAt)
    .filter((value): value is string => Boolean(value))
    .sort();
  return {
    columns: ((table?.columns ?? []) as unknown) as string[],
    rows,
    lastCheckedAt: dates[dates.length - 1],
  };
}

export default function PortalPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);
  const dataset = portalDataset(content.sections);
  const labels: LookupLabels = {
    searchLabel: t.toolSearchLabel,
    placeholder: t.toolPlaceholderOverview,
    button: t.toolButtonOverview,
    working: t.toolButtonWorking,
    statusLabel: t.toolStatusLabel,
    statusAll: t.toolStatusAll,
    statusWorking: t.toolStatusWorking,
    statusUnconfirmed: t.toolStatusUnconfirmed,
    statusExpired: t.toolStatusExpired,
    resultHeading: t.toolResultHeadingOverview,
    lastChecked: t.toolLastChecked,
    showing: t.toolShowing,
    emptyLead: t.toolEmptyLead,
    emptyDetail: t.toolEmptyDetail,
    errorLong: t.toolErrorLong,
    privacy: t.toolPrivacy,
    sourceLink: t.toolSourceLink,
  };

  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
        <div className="page-hero-shell">
          <div className="page-hero">
            <h1 className="display-line">{content.h1}</h1>
            <LookupTool
              id="portal-lookup"
              variant="overview"
              dataset={dataset}
              labels={labels}
              locale={locale}
              caption={content.sections.find((section) => section.id === "materials")?.table?.caption}
              captionHidden
            />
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
          <a className="text-action" href="#portal-lookup">
            Filter the portal lookup again
          </a>
          <a className="text-action" href="/mobs/">
            {t.closingPortalWait}
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
