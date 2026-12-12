import { defineCollection, defineContentConfig, z } from "@nuxt/content";
import { isValidIsoDate } from "./utils/date";
export default defineContentConfig({
  collections: {
    projects: defineCollection({
      type: "data",
      source: "projects/*.json",
      schema: z.object({
        id: z.string(),
        slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
        authorship: z.enum(["author", "contributor"]).optional(),
        updatedAt: z.string().refine(isValidIsoDate, "updatedAt must be a real date formatted YYYY-MM-DD"),
        order: z.number().optional(),
        image: z.string().optional(),
        images: z.array(z.string()).optional(),
        link: z.string().url(),
        demo: z.string().url().optional(),
        video: z.string().url().optional(),
        uptimeStatus: z.boolean().optional(),
        stack: z.array(z.string()),
        en: z.object({
          title: z.string(),
          description: z.string(),
          longDescription: z.array(z.string()).min(1),
        }),
        fr: z.object({
          title: z.string(),
          description: z.string(),
          longDescription: z.array(z.string()).min(1),
        }),
      }),
    }),
    technologies: defineCollection({
      type: "data",
      source: "technologies/*.json",
      schema: z.object({
        id: z.string(),
        icon: z.string().optional(),
        image: z.string().optional(),
        link: z.string().url(),
        en: z.object({
          title: z.string(),
          description: z.string(),
        }),
        fr: z.object({
          title: z.string(),
          description: z.string(),
        }),
      }),
    }),
  },
});
