/** Date formatting shared by server pages and client tools (no "use client" here). */

/** "2026-12-14" → "14 Dec 2026" in the site's locale; passes the string through when unparsable. */
export function formatDate(iso: string, locale: string): string {
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat(locale || "en", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
}

/** "2026-09-26T18:00Z" → "26 Sep 2026, 18:00 UTC"; passes the string through when unparsable. */
export function formatDateTime(iso: string, locale: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat(locale || "en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(parsed);
}
