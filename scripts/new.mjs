import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const title = process.argv.slice(2).join(" ").trim();
const slug = title
  .normalize("NFKD")
  .toLowerCase()
  .replace(/\p{M}/gu, "")
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
if (!slug) throw Error('Run npm run new -- "Title of my post"');
const file = resolve("src/posts", slug + ".md");
const date = new Date().toLocaleDateString("sv-SE");
await writeFile(
  file,
  `---
title: ${JSON.stringify(title)}
date: ${date}
topics: [Notes]
draft: true
---

`,
  { flag: "wx" },
);
console.log("Created draft", file);
