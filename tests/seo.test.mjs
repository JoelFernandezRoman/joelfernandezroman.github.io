import { test } from "node:test";
import assert from "node:assert/strict";
import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { build } from "astro";

test("the sitemap and page metadata agree on every public URL", async (t) => {
  const site = "https://notebook.example";
  const outDir = await mkdtemp(join(tmpdir(), "notebook-seo-"));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  await build({ site, outDir, logLevel: "silent" });
  const read = (file) => readFile(join(outDir, file), "utf8");

  const posts = JSON.parse(await read("search.json"));
  const pages = new Map([
    ["/", "WebSite"],
    ["/about/", "ProfilePage"],
    ["/archive/", "CollectionPage"],
    ...posts.map((post) => [post.url, "BlogPosting"]),
  ]);
  const sitemap = await read("sitemap.xml");
  const urls = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (match) => match[1]);
  assert.deepEqual(urls.sort(), [...pages.keys()].map((path) => new URL(path, site).href).sort());
  assert.ok((await read("robots.txt")).includes(`Sitemap: ${site}/sitemap.xml`));

  const titles = new Set();
  const descriptions = new Set();
  for (const [path, type] of pages) {
    const url = new URL(path, site).href;
    const head = (await read(path + "index.html")).split("</head>")[0];
    assert.ok(head.includes(`<link rel="canonical" href="${url}">`), path);
    assert.ok(head.includes(`<meta property="og:url" content="${url}">`), path);
    assert.doesNotMatch(head, /name="robots" content="[^"]*noindex/);
    titles.add(head.match(/<title>(.+?)<\/title>/)[1]);
    descriptions.add(head.match(/<meta name="description" content="([^"]+)"/)[1]);

    const schema = JSON.parse(head.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1]);
    assert.equal(schema["@type"], type);
    assert.equal(schema.url, url);
    assert.ok(head.includes(`property="og:image" content="${schema.image}"`), path);
    assert.ok(head.includes(`name="twitter:image" content="${schema.image}"`), path);
    const image = new URL(schema.image);
    if (image.origin === site) await access(join(outDir, decodeURIComponent(image.pathname)));
    const person = type === "ProfilePage" ? schema.mainEntity : schema.author;
    assert.equal(person["@type"], "Person");
    assert.equal(person.url, site + "/about/");
    if (type === "BlogPosting") {
      assert.equal(schema.headline, posts.find((post) => post.url === path).title);
      assert.equal(schema.mainEntityOfPage, url);
      assert.ok(head.includes(`property="article:published_time" content="${schema.datePublished}"`));
    }
  }
  assert.equal(titles.size, pages.size);
  assert.equal(descriptions.size, pages.size);

  const missing = await read("404.html");
  assert.match(missing, /name="robots" content="noindex"/);
  assert.doesNotMatch(missing, /rel="canonical"|application\/ld\+json/);
});
