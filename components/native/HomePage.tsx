import { Faq, inline, Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import type { PageContent } from "@/lib/content";
import { uiStringsFor } from "@/lib/ui-strings";
import LookupTool, {
  formatDate,
  LookupTable,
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
  const tableSection = content.sections.find((section) => section.id === "overview-tables");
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

  const renderList = (items: SectionView["items"] | undefined) =>
    items?.length ? (
      <ul className="fact-list">
        {items.map((item, index) => (
          <li key={index}>
            <strong>{item.title}</strong>
            <span>{inline(item.body)}</span>
          </li>
        ))}
      </ul>
    ) : null;

  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
        <div className="page-hero-shell">
          <div className="page-hero">
            <h1 className="page-h1">{content.h1}</h1>
            <p className="display-line">{config.brandName}</p>
            <LookupTool id="tool" variant="overview" dataset={dataset} labels={labels} locale={locale} />
            {content.heroText ? <p className="hero-intro">{content.heroText}</p> : null}
          </div>
        </div>

        {content.sections.map((section, index) => {
          const lead = section.body ? <div className="prose">{inline(section.body)}</div> : undefined;

          if (section.id === "answer") {
            return (
              <Section
                key={section.id}
                id={section.id}
                title={section.title}
                lead={lead}
                aside={
                  <div className="stamp-strip">
                    <span className="stamp-big" data-checked="1">
                      Checked {dataset.lastCheckedAt ? formatDate(dataset.lastCheckedAt, locale) : ""}
                    </span>
                  </div>
                }
              >
                {content.hero ? (
                  <figure className="site-figure">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={content.hero.src} alt={content.hero.alt} loading="lazy" />
                    <figcaption>
                      {content.hero.caption}
                      {content.hero.credit ? <span className="figure-credit">{content.hero.credit}</span> : null}
                    </figcaption>
                  </figure>
                ) : null}
                {renderList(section.items)}
                {content.ctas?.length ? (
                  <div className="cta-row">
                    {content.ctas.map((cta, ctaIndex) => (
                      <a key={cta.href} className={ctaIndex === 0 ? "btn btn-primary" : "btn btn-secondary"} href={cta.href}>
                        {cta.label}
                      </a>
                    ))}
                  </div>
                ) : null}
              </Section>
            );
          }

          if (section.id === "overview-tables") {
            const bodyHasDate = Boolean(
              dataset.lastCheckedAt && (section.body ?? "").includes(dataset.lastCheckedAt),
            );
            return (
              <Section key={section.id} id={section.id} title={section.title} lead={lead}>
                {section.items?.length ? (
                  <Points items={section.items.map((item) => ({ title: item.title, text: item.body ?? "" }))} />
                ) : null}
                <LookupTable
                  columns={dataset.columns}
                  rows={dataset.rows}
                  labels={labels}
                  locale={locale}
                  caption={section.table?.caption}
                />
                {!bodyHasDate && dataset.lastCheckedAt ? (
                  <p className="table-note">
                    {t.toolLastChecked}{" "}
                    <time dateTime={dataset.lastCheckedAt}>{formatDate(dataset.lastCheckedAt, locale)}</time>
                  </p>
                ) : null}
              </Section>
            );
          }

          if (section.id === "locations") {
            return (
              <Section key={section.id} id={section.id} title={section.title} band lead={lead}>
                <div className="split-media">
                  {renderList(section.items)}
                  <figure className="site-figure">
                    <SievePlate title={t.sieveTitle} />
                  </figure>
                </div>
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
                    {section.items.map((item, index) => (
                      <li key={index}>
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
              {section.items?.length ? (
                <Points items={section.items.map((item) => ({ title: item.title, text: item.body ?? "" }))} />
              ) : null}
            </Section>
          );
        })}

        <div className="closing-row">
          <a className="text-action" href="#tool">
            {t.closingCheckAgain}
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
