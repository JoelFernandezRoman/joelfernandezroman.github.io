# Joel Fernández’s engineering notebook

An Astro publication that builds to static HTML. Posts live in [src/posts](src/posts). IBM Plex and the illustrations are served locally. The browser only loads the interactive code needed by each page.

## Start writing

Use Node 24 LTS or newer. The first checkout needs `npm ci`. Start the site and create a draft in a second terminal.

```sh
npm run dev
npm run new -- "What a cache hit costs"
```

Open the file printed by the command in any Markdown editor. For Obsidian, open `src/posts` as a vault. The file name becomes the URL, so keep it stable after publication. Drafts appear in the dev server. Remove `draft: true` to include a post in the next production build. Dates control sorting and are not an automatic publishing schedule.

You can also create a Markdown file directly. This is a complete post.

```md
---
title: A tiny cache experiment
date: 2026-12-13
---

I ran the same request twice. The second response had an empty body.
```

The optional fields below control the presentation.

| Field | Example | Behavior |
| --- | --- | --- |
| `summary` | `How to spot a conditional request.` | Supplies the deck under the article title. Otherwise listings and search use the opening paragraph. |
| `topics` | `[Networking, Infrastructure]` | The first topic appears in lists. All topics support filtering and related articles. Defaults to Notes. |
| `featured` | `true` | Moves the post to the featured list. Recent articles show the six newest other posts. |
| `illustration` | `/trico/globe.webp` | Optional art for a featured article. Put custom art in `public/`. |
| `pose` | `thinking` | Choose book, terminal, coffee, thinking, sleep, or hooray. |
| `comment` | `Try the second request again.` | Trico’s first line when tapped. |
| `minutes` | `12` | Override the automatic estimate for hands-on articles. |

Use `##` for sections. Four or more sections generate a table of contents. Every heading gets a link. Standard Markdown tables, links, images, blockquotes, and fenced code work in ordinary posts. A filename on a fence generates a caption and copy action.

````md
```python title="example.py"
print("hello")
```
````

End a post with `## References` followed by a numbered list of Markdown links. The heading gets a direct link and appears in the contents of longer articles.

## Interactive writing

For a custom component, change the extension to `.mdx` and import it below the frontmatter. Keep paragraphs on separate lines inside components. Answers use a zero-based index.

```mdx
import Aside from "../components/Aside.astro"
import Predict from "../components/Predict.astro"

<Aside kind="tip" title="Try this">

Change the response header and send the request again.

</Aside>

<Predict question="Which status means Not Modified?" choices={["200", "304"]} answer={1}>

The server can return a 304 when the cached representation is still valid.

</Predict>
```

`Aside` also accepts `warning`, `note`, and `trico`. Use a native `<details>` with a `<summary>` for an expandable explanation. For a wide custom diagram or experiment, add `class="wide"` to its outer element. [AgentWalk](src/components/AgentWalk.astro), [ContextBudget](src/components/ContextBudget.astro), and [HttpLab](src/components/HttpLab.astro) show how to keep scripts local to an experiment. The [agent article](src/posts/building-an-ai-agent-from-scratch.mdx) doubles as the source for its three downloadable Python files.

## Build and verify

```sh
npm run check
npm test
npm run build
npm run preview
```

The example test uses Python 3 and the standard library. It checks the program’s output against the article, runs the four embedded tests, and tests the optional Ollama adapter with a simulated response. No model or key is needed. The site build only needs Node.

Publish the contents of `dist/` at the root of a static host. The default origin in [astro.config.mjs](astro.config.mjs) is the private Sites preview. For a different domain, set `SITE_URL` to the final origin before building. This determines canonical links, social metadata, and the links in `/rss.xml`. A private preview requires sign-in, so ordinary external feed readers need a public deployment.

## Customize

- [Author and profile links](src/lib/notebook.ts)
- [Light and dark palettes, font settings, and common layout](src/styles/site.css)
- [Article typography, code, and tables](src/styles/article.css)
- [Trico and featured illustration files](public/trico) and [generation prompts](docs/illustrations.md)

Search runs locally against a generated JSON index of titles, sections, summaries, dates, and topics. Bookmarks and theme preference stay in browser storage. The sample dates and first-person stories are illustrative. Review them before sharing publicly.

