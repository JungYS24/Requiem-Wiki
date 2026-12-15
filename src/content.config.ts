import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const infoValue = z.union([z.string(), z.number(), z.array(z.union([z.string(), z.number()]))]);

const wiki = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content' }),
  schema: z.object({
    title: z.string(),
    // 분류. 비워 두면 폴더 이름으로 자동 지정된다 (characters → 인물 등).
    category: z.union([z.string(), z.array(z.string())]).optional(),
    aliases: z.array(z.string()).default([]),
    summary: z.string().optional(),
    infobox: z.record(z.string(), infoValue).optional(),
    infoboxTitle: z.string().optional(),
    image: z.string().optional(),
    imageCaption: z.string().optional(),
    tags: z.array(z.string()).default([]),
    // true 면 "자리표시 문서" 배너를 띄운다. 실제 설정을 채우면 지우면 된다.
    placeholder: z.boolean().default(false),
    spoiler: z.boolean().default(false),
  }),
});

export const collections = { wiki };
