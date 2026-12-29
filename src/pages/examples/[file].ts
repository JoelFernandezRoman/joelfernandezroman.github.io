import { getEntry } from "astro:content";
import type { APIRoute } from "astro";
import { examples } from "../../lib/examples.mjs";

export async function getStaticPaths() {
  const post = await getEntry("posts", "building-an-ai-agent-from-scratch");
  if (!post?.body || (post.data.draft && !import.meta.env.DEV)) return [];
  return [...examples(post.body)].map(([file, source]) => ({ params: { file }, props: { source } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(props.source, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
