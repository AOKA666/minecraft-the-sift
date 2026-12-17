// The sections every content page renders, in the order the content JSON
// lists them, through one renderer. A page composes its own hero, tool and
// closing around these; the renderer only knows the section kinds the content
// model has: the answer block (page picture, points, the page's calls to
// action), a data table (or the update page's changelog ledger), a numbered
// step list, the FAQ, the source list, and the default title + points block.
import { Faq, inline, pointColumns, Points, Section } from "@/components/Layout";
import { formatDate } from "@/lib/format";
import type { PageContent, PageCta, PageImage, PageSection, PageTable } from "@/lib/content";
import type { UiStrings } from "@/lib/ui-strings";
import ContentTable, { statusWordFor, type ContentTableRow, type ContentWords } from "./ContentTable";

const MONTHS = [
  "January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December",
];

/** The words the data tables need, taken from the tool strings so the table
 * and the lookup tool always speak with one voice. */
export function contentWords(t: UiStrings): ContentWords {
  return {
    statusLabel: t.toolStatusLabel,
    working: t.toolStatusWorking,
    unconfirmed: t.toolStatusUnconfirmed,
    expired: t.toolStatusExpired,
    checked: t.toolLastChecked,
    source: t.toolSourceLink,
  };
}

function rowsOf(table: PageTable): ContentTableRow[] {
  // A directory row whose cells are all empty past the name (the wiki's
  // "History" heading) is not data; rendering it draws a blank row.
  return table.rows
    .filter((row) => row.cells.slice(1).some((cell) => (cell ?? "").trim() !== ""))
    .map((row) => ({
      cells: row.cells,
      status: row.status,
      observedAt: row.observedAt,
      sourceUrl: row.sourceUrl,
    }));
}

function columnMentions(columns: string[], pattern: RegExp): boolean {
  return columns.some((column) => pattern.test(column));
}

/** The checked date under a table, unless the section's own text already
 * names that date (the content copy usually leads with it) or an earlier
 * section on the page has already said it — one date, said once. */
function dateNote(
  body: string,
  iso: string | undefined,
  checked: string,
  locale: string,
  seenDates?: Set<string>,
) {
  if (!iso) return null;
  if (seenDates?.has(iso)) return null;
  const month = MONTHS[Number(iso.slice(5, 7)) - 1];
  const alreadySaid = body.includes(iso) || (month ? body.toLowerCase().includes(month.toLowerCase()) : false);
  seenDates?.add(iso);
  if (alreadySaid) return null;
  return (
    <p className="table-note">
      {checked}{" "}
      <time dateTime={iso}>{formatDate(iso, locale)}</time>
    </p>
  );
}

function isoDay(value: string | undefined): string | undefined {
  return value && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : undefined;
}

/** The update page's ledger: one dated row per announced change, newest
 * first, each with its status chip and its announcement source. Falls back
 * to the plain table when no row carries a date in its first cell. */
function Changelog({ table, words, locale }: { table: PageTable; words: ContentWords; locale: string }) {
  const dated = table.rows.some((row) => isoDay(row.cells[0]));
  if (!dated) {
    return (
      <ContentTable
        caption={table.caption}
        columns={table.columns}
        rows={rowsOf(table)}
        words={words}
        locale={locale}
        showStatus={false}
        showChecked={false}
        showSource
      />
    );
  }
  return (
    <ol className="changelog">
      {table.rows.map((row, index) => {
        const when = isoDay(row.cells[0]) ?? isoDay(row.observedAt);
        const what = row.cells[1] ?? "";
        const meta = row.cells.slice(2).filter(Boolean).join(", ");
        return (
          <li key={row.recordKey ?? index}>
            <time dateTime={when}>{when ? formatDate(when, locale) : "—"}</time>
            <div className="change-main">
              <p className="change-body">{inline(what)}</p>
              {meta ? <p className="change-meta">{meta}</p> : null}
              <p className="change-meta">
                {row.status ? (
                  <span className="status-chip" data-status={row.status}>
                    {statusWordFor(row.status, words)}
                  </span>
                ) : null}
                {row.sourceUrl ? (
                  <a className="table-link" href={row.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {words.source}
                  </a>
                ) : null}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** The page's one picture moment, with its caption and credit. */
export function Figure({ image }: { image: PageImage }) {
  return (
    <figure className="site-figure">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.alt} loading="lazy" />
      <figcaption>
        {image.caption}
        {image.credit ? <span className="figure-credit">{image.credit}</span> : null}
      </figcaption>
    </figure>
  );
}

/** The kit's Points markup without its `.ss-set` wrapper: a section whose
 * only child is the bare list itself counts as reading prose, so it carries
 * `data-reading`, PageIndex mounts and its "On this page" entries jump to a
 * real anchor (the owner's TOC finding on /mobs/ and /items/). The site's
 * bare-list column rules in app/site.css keep the columns identical. */
function BarePoints({ items }: { items: { title?: string; text?: string }[] }) {
  if (!items.length) return null;
  return (
    <ul className="ss-points" data-columns={String(pointColumns(items.length))}>
      {items.map((item, index) => (
        <li key={index}>
          <div className="ss-point">
            {item.title ? <strong className="ss-point-title">{inline(item.title)}</strong> : null}
            {item.text ? <span>{inline(item.text)}</span> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A question set that lives outside the sections array (items, update). */
export function FaqSection({ id, title, items }: { id: string; title: string; items: { question: string; answer: string }[] }) {
  return (
    <Section id={id} title={title}>
      {items.length ? <Faq items={items} /> : null}
    </Section>
  );
}

export function renderContentSection(
  section: PageSection,
  opts: {
    content: PageContent;
    words: ContentWords;
    locale: string;
    image?: PageImage;
    ctas?: PageCta[];
    stamp?: string;
    index: number;
    hideTable?: boolean;
    barePoints?: boolean;
    seenDates?: Set<string>;
  },
) {
  const { content, words, locale, image, ctas, stamp, hideTable, seenDates } = opts;
  const List = opts.barePoints ? BarePoints : Points;
  const lead = section.body ?? undefined;
  const table = section.table;

  if (table) {
    const note = dateNote(section.body, table.lastCheckedAt, words.checked, locale, seenDates);
    if (section.id === "changelog") {
      return (
        <Section key={section.id} id={section.id} title={section.title} lead={lead}>
          <Changelog table={table} words={words} locale={locale} />
          {note}
        </Section>
      );
    }
    const rows = rowsOf(table);
    return (
      <Section key={section.id} id={section.id} title={section.title} lead={lead}>
        {!hideTable ? (
          <ContentTable
            caption={table.caption}
            columns={table.columns}
            rows={rows}
            words={words}
            locale={locale}
            showStatus={!columnMentions(table.columns, /status/i) && rows.some((row) => Boolean(row.status))}
            showChecked={!columnMentions(table.columns, /checked|date/i) && rows.some((row) => Boolean(row.observedAt))}
            showSource={!columnMentions(table.columns, /source/i) && rows.some((row) => Boolean(row.sourceUrl))}
          />
        ) : null}
        {section.items?.length ? (
          <List items={section.items.map((item) => ({ title: item.title, text: item.body ?? "" }))} />
        ) : null}
        {note}
      </Section>
    );
  }

  if (section.id === "answer") {
    return (
      <Section
        key={section.id}
        id={section.id}
        title={section.title}
        lead={lead}
        aside={
          stamp ? (
            <div className="stamp-strip">
              <span className="stamp-big" data-checked="1">
                {words.checked} {stamp}
              </span>
            </div>
          ) : undefined
        }
      >
        {image ? <Figure image={image} /> : null}
        {section.items?.length ? (
          <List items={section.items.map((item) => ({ title: item.title, text: item.body ?? "" }))} />
        ) : null}
        {ctas?.length ? (
          <div className="cta-row">
            {ctas.map((cta, ctaIndex) => (
              <a key={cta.href} className={ctaIndex === 0 ? "btn btn-primary" : "btn btn-secondary"} href={cta.href}>
                {cta.label}
              </a>
            ))}
          </div>
        ) : null}
      </Section>
    );
  }

  if (section.id === "faq") {
    const items = section.items?.length
      ? section.items.map((item) => ({ question: item.title, answer: item.body ?? "" }))
      : (content.faq ?? []);
    return (
      <Section key={section.id} id={section.id} title={section.title} lead={lead}>
        {items.length ? <Faq items={items} /> : null}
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

  const stepItems = section.id === "steps" ? (section.steps?.length ? section.steps : section.items) : undefined;
  if (stepItems?.length) {
    return (
      <Section key={section.id} id={section.id} title={section.title} lead={lead}>
        <ol className="step-list">
          {stepItems.map((item, itemIndex) => (
            <li key={itemIndex}>
              <h3>{item.title}</h3>
              {item.action ? <p className="step-do">{inline(item.action)}</p> : null}
              {item.body ? <div className="prose">{inline(item.body)}</div> : null}
            </li>
          ))}
        </ol>
      </Section>
    );
  }

  return (
    <Section key={section.id ?? `section-${opts.index}`} id={section.id} title={section.title} lead={lead}>
      {image ? <Figure image={image} /> : null}
      {section.items?.length ? (
        <List items={section.items.map((item) => ({ title: item.title, text: item.body ?? "" }))} />
      ) : null}
    </Section>
  );
}
