import { formatDate } from "@/lib/format";
import { inline } from "@/components/Layout";

/** A content table straight from the approved copy: the section's own columns,
 * plus a checked date and a status chip column when the rows carry them. Used
 * by the portal, mobs, items and update pages. */
export type ContentTableRow = {
  cells: string[];
  status?: string;
  observedAt?: string;
  sourceUrl?: string;
};

export type ContentWords = {
  statusLabel: string;
  working: string;
  unconfirmed: string;
  expired: string;
  checked: string;
  source: string;
};

export function statusWordFor(status: string | undefined, words: ContentWords): string {
  if (status === "working") return words.working;
  if (status === "expired") return words.expired;
  return words.unconfirmed;
}

/** Directory tables come straight from the dataset, whose columns are raw
 * record keys ("behavior", "native-mobs"); headers read as prose instead. */
export function prettyColumn(column: string): string {
  const text = column.trim();
  if (!text) return text;
  return text
    .split(/[\s-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function ContentTable({
  caption,
  columns,
  rows,
  words,
  locale,
  showStatus = true,
  showChecked = true,
  showSource = false,
}: {
  caption?: string;
  columns: string[];
  rows: ContentTableRow[];
  words: ContentWords;
  locale: string;
  showStatus?: boolean;
  showChecked?: boolean;
  showSource?: boolean;
}) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        {caption ? <caption className="table-caption">{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} scope="col">
                {prettyColumn(column)}
              </th>
            ))}
            {showChecked ? <th scope="col">{words.checked}</th> : null}
            {showSource ? <th scope="col">{words.source}</th> : null}
            {showStatus ? <th scope="col">{words.statusLabel}</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.cells.map((cell, cellIndex) => (
                <td key={cellIndex} data-label={prettyColumn(columns[cellIndex] ?? "")}>
                  {(cell ?? "").trim() !== "" ? inline(cell) : "—"}
                </td>
              ))}
              {showChecked ? (
                <td data-label={words.checked}>
                  {row.observedAt ? (
                    <time dateTime={row.observedAt}>{formatDate(row.observedAt, locale)}</time>
                  ) : (
                    "—"
                  )}
                </td>
              ) : null}
              {showSource ? (
                <td data-label={words.source}>
                  {row.sourceUrl ? (
                    <a className="table-link" href={row.sourceUrl} target="_blank" rel="noopener noreferrer">
                      {words.source}
                    </a>
                  ) : (
                    "—"
                  )}
                </td>
              ) : null}
              {showStatus ? (
                <td data-label={words.statusLabel}>
                  <span className="status-chip" data-status={row.status ?? "unconfirmed"}>
                    {statusWordFor(row.status, words)}
                  </span>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
