// The article is the single source of truth for the downloadable examples.
export function examples(body) {
  const sources = new Map();
  const fences = /^```python title="([a-z_]+\.py)"\r?\n([\s\S]*?)^```\s*$/gm;
  for (const [, file, contents] of body.matchAll(fences)) {
    const prefix = sources.get(file) ?? "";
    sources.set(file, prefix + (prefix ? "\n\n" : "") + contents.trimEnd() + "\n");
  }
  return sources;
}
