"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { capabilityRunners } from "@/lib/capabilities";
import type { CapabilityResult, CapabilityValue, Dataset, DatasetRow } from "@/lib/capability-runtime";
import { formatDate } from "@/lib/format";
import { formatMessage } from "@/lib/ui-strings";

export type LookupVariant = "overview" | "mobs" | "items";
export type LookupRow = DatasetRow;
export type LookupDataset = Dataset;

export type LookupLabels = {
  searchLabel: string;
  placeholder: string;
  button: string;
  working: string;
  statusLabel: string;
  statusAll: string;
  statusWorking: string;
  statusUnconfirmed: string;
  statusExpired: string;
  resultHeading: string;
  lastChecked: string;
  showing: string;
  emptyLead: string;
  emptyDetail: string;
  errorLong: string;
  privacy: string;
  sourceLink: string;
};

type RunnerParams = Record<string, string | number | boolean | string[]>;

const CONTRACT_PARAMS: Record<LookupVariant, RunnerParams> = {
  overview: { source: "overview-tables", pageSize: 25, searchColumns: ["0", "1"], statusFilter: true },
  mobs: { source: "sift-mobs-directory", pageSize: 25, searchColumns: ["0"], statusFilter: true },
  items: { source: "sift-items-directory", pageSize: 25, searchColumns: ["0"], statusFilter: true },
};

const STATUS_VALUES = ["working", "unconfirmed", "expired"] as const;

export function statusWord(status: string | undefined, labels: LookupLabels): string {
  if (status === "working") return labels.statusWorking;
  if (status === "unconfirmed") return labels.statusUnconfirmed;
  if (status === "expired") return labels.statusExpired;
  return "—";
}

/** Dates format through the shared lib/format helper, so the tool's table and
 * the page's own tables always agree. */
export { formatDate };

/** The lookup result table, shared by the tool and the page's own full table. */
export function LookupTable({ columns, rows, labels, locale, caption, captionHidden }: {
  columns: string[];
  rows: LookupRow[];
  labels: LookupLabels;
  locale: string;
  caption?: string;
  captionHidden?: boolean;
}) {
  const statusHeader = (columns[2] ?? "").trim() || labels.statusLabel;
  return (
    <div className="table-wrap">
      <table className="data-table">
        {caption ? <caption className={captionHidden ? "table-caption sr-only" : "table-caption"}>{caption}</caption> : null}
        <thead>
          <tr>
            <th scope="col">{columns[0] ?? ""}</th>
            <th scope="col">{statusHeader}</th>
            <th scope="col">{labels.lastChecked}</th>
            <th scope="col">{labels.sourceLink}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <td className="cell-main" data-label={columns[0] ?? ""}>
                <span className="cell-name">{row.cells[0]}</span>
                {row.cells[1] ? <span className="cell-detail">{" "}{row.cells[1]}</span> : null}
              </td>
              <td data-label={statusHeader}>
                <span className="status-chip" data-status={row.status ?? "unconfirmed"}>
                  {statusWord(row.status, labels)}
                </span>
              </td>
              <td data-label={labels.lastChecked}>
                {row.observedAt ? (
                  <time dateTime={row.observedAt}>{formatDate(row.observedAt, locale)}</time>
                ) : (
                  "—"
                )}
              </td>
              <td data-label={labels.sourceLink}>
                {row.sourceUrl ? (
                  <a className="table-link" href={row.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {labels.sourceLink}
                  </a>
                ) : (
                  "—"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The Sift's lookup tool: one search field, one status filter, one table.
 * Idle lists every record; typing filters instantly in the browser; the
 * button and Enter re-run the search with a visible working state. */
export default function LookupTool({ id, variant, dataset, labels, locale, caption, captionHidden }: {
  id: string;
  variant: LookupVariant;
  dataset: LookupDataset;
  labels: LookupLabels;
  locale: string;
  caption?: string;
  captionHidden?: boolean;
}) {
  const runner = capabilityRunners[`lookup-${variant}`];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [phase, setPhase] = useState<"idle" | "working" | "success" | "error" | "empty">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<CapabilityResult>(() => ({
    status: "success",
    table: {
      columns: dataset.columns,
      rows: dataset.rows,
      lastCheckedAt: dataset.lastCheckedAt,
      total: dataset.rows.length,
    },
  }));

  if (!runner) return null;

  async function run(nextQuery: string, nextStatus: string, withWorking: boolean) {
    if (nextQuery.trim().length > 60) {
      setPhase("error");
      setError(labels.errorLong);
      return;
    }
    setError("");
    if (withWorking) {
      setPhase("working");
      // Yield so the working state commits as its own render before the
      // (instant, local) result: the measurement kit reports from data-state
      // and needs to see idle → working → success, else neither event fires.
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    const values: Record<string, CapabilityValue> = { query: nextQuery, statusFilter: nextStatus };
    const res = await runner(values, { params: CONTRACT_PARAMS[variant], dataset });
    setResult(res);
    setPhase(res.status === "success" ? "success" : res.status === "error" ? "error" : "empty");
  }

  function onQuery(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.value;
    setQuery(next);
    void run(next, status, false);
  }

  function onStatus(event: ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value;
    setStatus(next);
    void run(query, next, false);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(query, status, true);
  }

  const rows = result.table?.rows ?? [];
  const total = result.table?.total ?? dataset.rows.length;

  return (
    <section
      id={id}
      className="tool-card"
      data-capability={`lookup-${variant}`}
      data-operation="dataset-query"
      data-state={phase}
      data-error={phase === "error" ? "query_too_long" : undefined}
      aria-busy={phase === "working" || undefined}
    >
      <form className="tool-form" onSubmit={onSubmit}>
        <div className="tool-row">
          <label className="tool-label" htmlFor={`${id}-q`}>
            {labels.searchLabel}
          </label>
          <div className="tool-row-fields">
            <input
              id={`${id}-q`}
              className="lookup-input"
              name="query"
              type="search"
              autoComplete="off"
              placeholder={labels.placeholder}
              value={query}
              onChange={onQuery}
            />
            <select
              id={`${id}-status`}
              className="lookup-select"
              name="status"
              aria-label={labels.statusLabel}
              value={status}
              onChange={onStatus}
            >
              <option value="">{labels.statusAll}</option>
              {STATUS_VALUES.map((value) => (
                <option key={value} value={value}>
                  {statusWord(value, labels)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button className="btn btn-primary" type="submit" data-jtbd-action="search">
          {phase === "working" ? labels.working : labels.button}
        </button>
        {error ? (
          <p className="tool-error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
      <div className="tool-result" data-tool-output data-state={phase === "idle" ? "success" : phase}>
        <div className="result-head">
          <h3 className="result-title">{labels.resultHeading}</h3>
          <p className="tool-meta" aria-live="polite">
            {formatMessage(labels.showing, { shown: String(rows.length), total: String(total) })}
            {dataset.lastCheckedAt ? (
              <span>
                {" · "}
                {labels.lastChecked}{" "}
                <time dateTime={dataset.lastCheckedAt}>{formatDate(dataset.lastCheckedAt, locale)}</time>
              </span>
            ) : null}
          </p>
        </div>
        {phase === "empty" ? (
          <div className="tool-empty">
            <p className="empty-lead">{labels.emptyLead}</p>
            <p className="muted">{labels.emptyDetail}</p>
          </div>
        ) : (
          <LookupTable columns={result.table?.columns ?? dataset.columns} rows={rows} labels={labels} locale={locale} caption={caption} captionHidden={captionHidden} />
        )}
      </div>
      <p className="tool-privacy muted">{labels.privacy}</p>
    </section>
  );
}
