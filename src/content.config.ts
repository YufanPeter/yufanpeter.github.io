import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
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
    repoUrl: z.url(),
    secondaryRepoUrl: z.url().optional(),
    secondaryRepoLabel: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    highlights: z.array(z.string()),
  }),
});

export const collections = { projects };
