import type { APIRoute } from "astro";
import { description, link, published, siteName, summary } from "../lib/notebook";
import { escapeXml } from "../lib/xml";

export const GET: APIRoute = async ({ site }) => {
  const items = (await published()).map((post) => {
    const url = escapeXml(new URL(link(post), site).href);
    return `<item>
      <title>${escapeXml(post.data.title)}</title>
      <pubDate>${post.data.date.toUTCString()}</pubDate>
      <link>${url}</link><guid>${url}</guid>
      <description>${escapeXml(summary(post))}</description>
    </item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>${escapeXml(siteName)}</title>
  <link>${escapeXml(new URL("/", site).href)}</link>
  <description>${escapeXml(description)}</description>
  <language>en</language>
  ${items.join("\n")}
</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
};
