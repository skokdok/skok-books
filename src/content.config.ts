import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const root = './src/content/books';
const localFile = z.string().regex(/^\/(?!\/)[^?#\\]+$/);
const book = defineCollection({
  loader: glob({ base: root, pattern: '*/index.md', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({
    title: z.string().min(1),
    author: z.string().min(1),
    year: z.number().int(),
    genre: z.string(),
    status: z.enum(['soon', 'published']),
    cover: z.union([z.enum(['okna', 'sad']), localFile]),
    pdf: z.union([z.literal(''), localFile]).optional(),
    epub: z.union([z.literal(''), localFile]).optional(),
    order: z.number().int(),
  }),
});
const chapter = defineCollection({
  loader: glob({ base: root, pattern: ['*/*.md', '!*/index.md'], generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    title: z.string().min(1),
    order: z.number().int(),
    draft: z.boolean().default(false),
    description: z.string().optional(),
  }),
});
const author = defineCollection({
  loader: glob({ base: './src/content/authors', pattern: '*.md' }),
  schema: z.object({ name: z.string(), bio: z.string(), order: z.number().int().default(0) }),
});
export const collections = { book, chapter, author };
