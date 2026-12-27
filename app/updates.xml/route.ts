import { absoluteSiteUrl } from "@/lib/site-config";
import records from "@/lib/sift-records.json";

export const dynamic = "force-static";

function escapeXml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function GET() {
  const items = records.filter(r => r.date).reverse().map(r => {
    const link = absoluteSiteUrl("/tools/fact-checker/") + "?q=" + encodeURIComponent(r.title);
    return `<item><title>${escapeXml(r.game + " • " + r.title)}</title>
      <link>${escapeXml(link)}</link><guid>${escapeXml(link)}</guid>
      <pubDate>${new Date(r.date).toUTCString()}</pubDate>
      <description>${escapeXml(r.body)}</description></item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel><title>The Sift updates</title>
    <link>${escapeXml(absoluteSiteUrl("/update/"))}</link>
    <description>Vanilla and Dungeons II announcements and patches</description>
    ${items.join("")}</channel></rss>`, {headers: {"Content-Type":"application/rss+xml"}});
}
