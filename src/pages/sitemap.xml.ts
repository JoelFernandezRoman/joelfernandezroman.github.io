import type { APIRoute } from "astro";
import { link, pages, published } from "../lib/notebook";
import { escapeXml } from "../lib/xml";

export const GET: APIRoute = async ({ site }) => {
  const posts = await published();
  const paths = [
    ...pages.map(([, path]) => path),
    ...posts.filter((post) => !post.data.draft).map(link),
  ];
  const entries = paths.map((path) => `  <url><loc>${escapeXml(new URL(path, site).href)}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
