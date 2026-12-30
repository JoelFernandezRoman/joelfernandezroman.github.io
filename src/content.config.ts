import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const posts = defineCollection({
  loader: glob({ base: "./src/posts", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string().min(1),
    date: z.coerce.date(),
    summary: z.string().optional(),
    description: z.string().trim().min(1).optional(),
    topics: z.array(z.string().trim().min(1)).min(1).default(["Notes"]),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    illustration: z.string().optional(),
    illustrationAlt: z.string().optional(),
    pose: z.enum(["terminal", "book", "thinking", "hooray", "coffee", "sleep"]).default("book"),
    comment: z.string().optional(),
    minutes: z.number().int().positive().optional(),
  }),
});

export const collections = { posts };
