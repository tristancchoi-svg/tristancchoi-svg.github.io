import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * One Markdown file per project repo in src/content/projects/.
 * Published entries (draft: false) must carry a pitch, a hero figure with provenance,
 * a stack list and a GitHub URL; drafts may be just a title and repo name.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        repo: z.string().describe('owner/name on GitHub'),
        draft: z.boolean().default(true),
        order: z.number().default(99),
        featured: z.boolean().default(true),
        pitch: z.string().optional(),
        hero: z
          .object({
            src: image(),
            alt: z.string().min(10),
            caption: z.string(),
            sourceUrl: z.url().describe('Where the figure came from in the repo'),
          })
          .optional(),
        stack: z.array(z.string()).default([]),
        links: z
          .object({
            github: z.url().optional(),
            docs: z.url().optional(),
          })
          .default({}),
      })
      .superRefine((p, ctx) => {
        if (p.draft) return;
        for (const key of ['pitch', 'hero'] as const) {
          if (!p[key]) ctx.addIssue({ code: 'custom', message: `published project needs "${key}"`, path: [key] });
        }
        if (!p.links.github) ctx.addIssue({ code: 'custom', message: 'published project needs links.github', path: ['links'] });
        if (p.stack.length === 0) ctx.addIssue({ code: 'custom', message: 'published project needs a stack', path: ['stack'] });
      }),
});

export const collections = { projects };
