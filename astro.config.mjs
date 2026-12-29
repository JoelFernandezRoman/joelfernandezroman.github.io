import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

// Fenced code can optionally carry a filename, e.g. python title="agent.py".
const element = (tagName, properties, children) => ({ type: "element", tagName, properties, children });
const text = (value) => ({ type: "text", value });
const codeFrame = {
  name: "notebook-code-frame",
  root(root) {
    const { lang, meta } = this.options;
    const label = meta?.__raw?.match(/title="([^"]+)"/)?.[1] || lang;
    const caption = element("figcaption", {}, [
      element("span", {}, [text(label)]),
      element("button", { type: "button", class: "copy", ariaLabel: "Copy " + label }, [text("Copy")]),
    ]);
    root.children = [
      element("figure", { class: "listing", "data-lang": lang }, [caption, ...root.children]),
    ];
  },
};

export default defineConfig({
  site: process.env.SITE_URL || "https://joel-engineering-notebook.ailylabs-0835.chatgpt.site",
  integrations: [mdx()],
  devToolbar: { enabled: false },
  markdown: {
    shikiConfig: { theme: "css-variables", transformers: [codeFrame] },
  },
});
