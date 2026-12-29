import type { APIRoute } from "astro";
import { author, description, link, published, summary } from "../lib/notebook";

const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export const GET: APIRoute = async ({ site }) => {
  const items = (await published()).map((post) => {
    const url = escape(new URL(link(post), site).href);
    return `<item>
      <title>${escape(post.data.title)}</title>
      <pubDate>${post.data.date.toUTCString()}</pubDate>
      <link>${url}</link><guid>${url}</guid>
      <description>${escape(summary(post))}</description>
    </item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>${escape(author.name)} · Engineering Notebook</title>
  <link>${site}</link>
  <description>${escape(description)}</description>
  <language>en</language>
  ${items.join("\n")}
</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
};
