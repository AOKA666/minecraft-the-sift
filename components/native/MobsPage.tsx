// The Sift mobs page: the lookup tool is the first screen — one search over
// the Dungeons II directory, checked and sourced — then the sections answer
// "is there a mob list for vanilla yet", show the status record, the full
// directory table, the questions and the sources, and close back at the tool.
import { inline } from "@/components/Layout";
import { formatDate } from "@/lib/format";
import siftMobs from "@/lib/datasets/sift-mobs";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { LookupTool, type LookupDataset, type LookupLabels, type LookupRow } from "./LookupTool";
import { contentWords, renderContentSection } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

function recordKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** The wiki directory becomes the lookup tool's dataset: one row per mob,
 * the wiki's own observed date and source link carried along. */
function buildDataset(): LookupDataset {
  const rows: LookupRow[] = siftMobs.records
    .filter((record) => record.name.toLowerCase() !== "history")
    .map((record) => {
      const preferred = ["behavior", "classification", "role"]
        .map((key) => record.fields[key])
        .filter((value): value is string => Boolean(value));
      const detail = preferred.length
        ? preferred.join(" · ")
        : Object.values(record.fields)
            .filter((value): value is string => Boolean(value))
            .slice(0, 2)
            .join(" · ");
      return {
        cells: [record.name, detail],
        status: "working",
        recordKey: recordKey(record.name),
        observedAt: siftMobs.observedAt,
        sourceUrl: record.sourceUrl,
      };
    });
  return {
    columns: ["Mob", "", "Status"],
    rows,
    lastCheckedAt: siftMobs.observedAt,
  };
}

export default function MobsPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const locale = config.language || "en";
  const words = contentWords(t);
  const dataset = buildDataset();
  const labels: LookupLabels = {
    searchLabel: t.toolSearchLabelMobs,
    placeholder: t.toolPlaceholderMobs,
    button: t.toolButtonMobs,
    working: t.toolButtonWorking,
    statusLabel: t.toolStatusLabel,
    statusAll: t.toolStatusAll,
    statusWorking: t.toolStatusWorking,
    statusUnconfirmed: t.toolStatusUnconfirmed,
    statusExpired: t.toolStatusExpired,
    resultHeading: t.toolResultHeadingMobs,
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
            <LookupTool id="tool" variant="mobs" dataset={dataset} labels={labels} locale={locale} />
            <p className="hero-intro">{inline(content.heroText)}</p>
          </div>
        </div>
        {content.sections.map((section, index) =>
          renderContentSection(section, {
            content,
            words,
            locale,
            ctas: section.id === "answer" ? content.ctas : undefined,
            stamp: formatDate(siftMobs.observedAt, locale),
            index,
          }),
        )}
        <div className="closing-row">
          <a className="text-action" href="#tool">
            {t.closingFindMob}
          </a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
