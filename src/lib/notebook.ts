import { getCollection, type CollectionEntry } from "astro:content";

export const author = {
  name: "Joel Fernández",
  github: "https://github.com/joelfernandezroman",
  linkedin: "https://www.linkedin.com/in/joel-fernandez-roman/",
};

export const siteName = author.name + " · Engineering Notebook";
export const description = `Explore ${author.name}’s software engineering notebook. Build a Python AI agent, experiment with HTTP caching, and trace slow requests.`;

export const pages = [
  ["Home", "/"],
  ["Archive", "/archive/"],
  ["About", "/about/"],
] as const;

export type Post = CollectionEntry<"posts">;
export async function published() {
  const posts = await getCollection("posts", ({ data }) => !data.draft || import.meta.env.DEV);
  return posts.sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id),
  );
}

export function link(post: Post) {
  return `/writing/${post.id}/`;
}

export function topicUrl(topic: string) {
  return "/archive/?topic=" + encodeURIComponent(topic);
}

export function topics(posts: Post[]) {
  return [...new Set(posts.flatMap((post) => post.data.topics))].sort();
}

export function summary(post: Post) {
  const deck = post.data.summary?.trim();
  if (deck) return deck;
  const first = post.body
    ?.split(/\n\s*\n/)
    .find((p) => /^\p{L}/u.test(p.trim()) && !p.trim().startsWith("import "));
  const clean =
    first
      ?.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_`]/g, "")
      .replace(/\s+/g, " ")
      .trim() || post.data.title;
  return clean.length <= 165 ? clean : clean.slice(0, 162).replace(/\s\S*$/, "") + "…";
}

export function minutes(post: Post) {
  const words = (post.body ?? "")
    .replace(/^import .*$/gm, "")
    .replace(/<[^>]*>/g, "")
    .match(/\S+/g);
  return post.data.minutes ?? Math.max(1, Math.ceil((words?.length ?? 0) / 210));
}

export function formatDate(date: Date, year = true) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  });
}

export function related(current: Post, posts: Post[]) {
  const score = (post: Post) => post.data.topics.filter((t) => current.data.topics.includes(t)).length;
  return posts
    .filter((post) => post.id !== current.id && score(post) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3);
}
