import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { tmpdir } from "node:os";

test("the draft command handles punctuation and never overwrites a post", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "notebook-draft-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(join(dir, "src/posts"), { recursive: true });
  const script = fileURLToPath(new URL("../scripts/new.mjs", import.meta.url));
  const run = (title) => spawnSync(process.execPath, [script, title], { cwd: dir, encoding: "utf8" });
  const title = 'Café & code, "one"';
  const file = join(dir, "src/posts/cafe-code-one.md");
  assert.equal(run(title).status, 0);
  const post = await readFile(file, "utf8");
  assert.ok(post.includes("title: " + JSON.stringify(title)));
  assert.match(post, /^draft: true$/m);
  assert.match(post, /^date: \d{4}-\d{2}-\d{2}$/m);
  assert.notEqual(run("Cafe code one").status, 0);
  assert.equal(await readFile(file, "utf8"), post);
  assert.notEqual(run("").status, 0);
});

