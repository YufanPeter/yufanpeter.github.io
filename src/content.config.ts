import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    /** Short qualifier shown after the title, e.g. "Individual Project". */
    context: z.string().optional(),
    summary: z.string(),
    order: z.number(),
    featured: z.boolean().default(true),
    period: z.string(),
    category: z.enum(['AI Agents', 'Systems & Infra', 'Multimodal & RAG', 'Research & ML']),
    tags: z.array(z.string()),
    stack: z.array(z.string()),
    metrics: z.array(
      z.object({
        value: z.string(),
        label: z.string(),
      })
    ),
    award: z.string().optional(),
    /** Logo of the organization the project is associated with (school, competition, OSS org). */
    orgLogo: z.string().optional(),
    orgLogoInvertDark: z.boolean().optional(),
    repoUrl: z.url(),
    /** Site path of a demo page; the homepage row links here instead of the repo. */
    demoPath: z.string().startsWith('/').optional(),
    secondaryRepoUrl: z.url().optional(),
    secondaryRepoLabel: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    highlights: z.array(z.string()),
  }),
});

/** Study notes, imported from Notion. */
const notes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    /** Notes are grouped under their course on the homepage. */
    course: z.string(),
    order: z.number(),
  }),
});

export const collections = { projects, notes };
