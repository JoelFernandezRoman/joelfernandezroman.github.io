import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { examples } from "../src/lib/examples.mjs";

test("the article's examples run together without network access", async (t) => {
  const file = new URL("../src/posts/building-an-ai-agent-from-scratch.mdx", import.meta.url);
  const post = await readFile(file, "utf8");
  const sources = examples(post);
  assert.deepEqual([...sources.keys()], ["agent.py", "local_model.py", "test_agent.py"]);
  const dir = await mkdtemp(join(tmpdir(), "notebook-example-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  for (const [file, source] of sources) await writeFile(join(dir, file), source);
  function python(...args) {
    const run = spawnSync("python3", ["-B", ...args], { cwd: dir, encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    return run.stdout;
  }
  const expected = post.match(/^```text title="Output"\n([\s\S]*?)^```/m)[1];
  assert.equal(python("agent.py"), expected);
  python("-m", "unittest", "test_agent");
  python(
    "-c",
    `
import json
from unittest.mock import MagicMock, patch
from local_model import local_model, run, QUESTION
fixture = json.dumps({"action": "finish", "value": "No evidence"})
response = MagicMock()
response.__enter__.return_value.read.return_value = json.dumps({"message":{"content":fixture}})
with patch("local_model.urlopen", return_value=response) as send:
    assert run(QUESTION, local_model("fake"))[0] == "No evidence"
    body = json.loads(send.call_args.args[0].data)
    assert "3.12.7" not in json.dumps(body)
    assert body["stream"] is False
`,
  );
});
