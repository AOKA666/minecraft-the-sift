// The Sift items page: the lookup tool searches the known and expected item
// record first; the sections then explain what the items do, show the full
// record table, the wiki directory, the questions and the sources, and the
// page closes back at the tool.
import { inline } from "@/components/Layout";
import { formatDate } from "@/lib/format";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { FaqSection, contentWords, renderContentSection } from "./ContentSections";
import LookupTool, { type LookupDataset, type LookupLabels, type LookupRow } from "./LookupTool";
import type { NativeRouteProps } from "./registry";

function recordKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function ItemsPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);
  const itemSection = content.sections.find((section) => section.id === "item-table")!;
  const table = itemSection?.table;
  const rows: LookupRow[] = (table?.rows ?? []).map((row, index) => ({
    cells: [row.cells[0] ?? `Row ${index + 1}`, row.cells[1] ?? ""],
    status: row.status ?? "unconfirmed",
    recordKey: row.recordKey ?? recordKey(row.cells[0] ?? `row-${index}`),
    observedAt: row.observedAt,
    sourceUrl: row.sourceUrl,
  }));
  const dataset: LookupDataset = {
    columns: [table?.columns[0] ?? "Item", "", "Status"],
    rows,
    lastCheckedAt: table?.lastCheckedAt,
  };
  const labels: LookupLabels = {
    searchLabel: t.toolSearchLabelItems,
    placeholder: t.toolPlaceholderItems,
    button: t.toolButtonItems,
    working: t.toolButtonWorking,
    statusLabel: t.toolStatusLabel,
    statusAll: t.toolStatusAll,
    statusWorking: t.toolStatusWorking,
    statusUnconfirmed: t.toolStatusUnconfirmed,
    statusExpired: t.toolStatusExpired,
    resultHeading: t.toolResultHeadingItems,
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
              id={itemSection.id}
              variant="items"
              dataset={dataset}
              labels={labels}
              locale={locale}
              caption={table?.caption}
            />
            <p className="hero-intro">{inline(content.heroText)}</p>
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
          <a className="text-action" href={`#${itemSection.id}`}>
            {t.closingFindItem}
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
