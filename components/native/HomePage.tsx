// The Sift home: one page that answers "what is the Sift", dates every
// official mention, separates the Mojang dimension from the Mielon mod,
// and hands the visitor the fact checker — 5 rows, each with a check date
// and a source link — before pointing on to the rest of the site.
import { Faq, inline, Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import type { PageContent } from "@/lib/content";
import { uiStringsFor } from "@/lib/ui-strings";
import ContentTable from "./ContentTable";
import { contentWords } from "./ContentSections";
import LookupTool, {
  type LookupDataset,
  type LookupLabels,
  type LookupRow,
} from "./LookupTool";
import type { NativeRouteProps } from "./registry";
import SievePlate from "./SievePlate";

type SectionView = PageContent["sections"][number];

function buildDataset(section: SectionView | undefined): LookupDataset {
  const table = section?.table;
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

export default function HomePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);
  const tableSection = content.sections.find((section) => section.id === "overview-tables")!;
  const dataset = buildDataset(tableSection);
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
            {content.heroText ? <p className="hero-intro">{inline(content.heroText)}</p> : null}
            <div className="cta-row">
              <a className="btn btn-primary" href={`#${tableSection.id}`}>
                {t.toolPageCta}
              </a>
            </div>
          </div>
        </div>

        {content.sections.map((section, index) => {
          const lead = section.body ?? undefined;
          const points = section.items?.length
            ? (
              <Points items={section.items.map((item) => ({ title: item.title, text: item.body ?? "" }))} />
            )
            : null;

          if (section.id === "one-answer") {
            return (
              <Section key={section.id} id={section.id} title={section.title} lead={lead}>
                {points}
                <figure className="site-figure">
                  <SievePlate title={t.sieveTitle} />
                </figure>
              </Section>
            );
          }

          if (section.id === "official-mentions") {
            const table = section.table;
            return table ? (
              <Section key={section.id} id={section.id} title={section.title} lead={lead}>
                <ContentTable
                  caption={table.caption}
                  columns={table.columns}
                  rows={table.rows}
                  words={words}
                  locale={locale}
                  showStatus={false}
                  showChecked={false}
                  showSource
                />
              </Section>
            ) : null;
          }

          if (section.id === "overview-tables") {
            return (
              <Section key={section.id} id={section.id} title={section.title} lead={lead}>
                {points}
                <LookupTool
                  id={section.id}
                  variant="overview"
                  dataset={dataset}
                  labels={labels}
                  locale={locale}
                  caption={section.table?.caption}
                  captionHidden
                />
              </Section>
            );
          }

          if (section.id === "faq") {
            return (
              <Section key={section.id} id={section.id} title={section.title} lead={lead}>
                {content.faq?.length ? <Faq items={content.faq} /> : null}
              </Section>
            );
          }

          if (section.id === "sources") {
            return (
              <Section key={section.id} id={section.id} title={section.title} lead={lead}>
                {section.items?.length ? (
                  <ul className="source-list">
                    {section.items.map((item, itemIndex) => (
                      <li key={itemIndex}>
                        <strong>{item.title}</strong>
                        {item.body ? <span>{" "}{inline(item.body)}</span> : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Section>
            );
          }

          return (
            <Section
              key={section.id ?? `section-${index}`}
              id={section.id ?? `section-${index}`}
              title={section.title}
              lead={lead}
            >
              {points}
            </Section>
          );
        })}

        <div className="closing-row">
          <a className="text-action" href={`#${tableSection.id}`}>
            {t.closingCheckAgain}
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
