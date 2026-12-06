import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Each case study lives in its own folder (`src/content/case-studies/<slug>/index.mdx`)
// with its images next to it, so `image()` can optimize them at build time.
const caseStudies = defineCollection({
  loader: glob({ pattern: "**/index.{md,mdx}", base: "./src/content/case-studies" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      date: z.coerce.date(),
      cover: image().optional(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
    }),
});

export const collections = { caseStudies };
