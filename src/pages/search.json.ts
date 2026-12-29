import type { APIRoute } from "astro";
import { link, published, summary, formatDate } from "../lib/notebook";

export const GET: APIRoute = async () =>
  Response.json(
    (await published()).map((post) => ({
      title: post.data.title,
      url: link(post),
      date: formatDate(post.data.date),
      topics: post.data.topics,
      summary: summary(post),
      sections: post.body?.match(/^##+ .+$/gm)?.join(" ") ?? "",
    })),
  );
