import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const scalar = z.union([z.string(), z.number()]);
const cellValue = z.union([scalar, z.array(scalar)]);
// 값에 객체를 주면 하위 행이 된다. 예) 성우: { 한국어: "...", 일본어: "..." }
const infoValue = z.union([cellValue, z.record(z.string(), cellValue)]);
const imageItem = z.object({ src: z.string(), caption: z.string().optional() });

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
    // 인포박스 제목 아래 작은 줄들 (원어 표기, 영문 이름 등)
    infoboxSubtitles: z.array(z.string()).default([]),
    image: z.string().optional(),
    imageCaption: z.string().optional(),
    // 여러 장이면 인포박스에서 탭으로 전환 (예: 원작 / 설정화)
    images: z.array(imageItem).default([]),
    // 인포박스 맨 아래 접기 행 (예: [ 공식 능력치 ])
    infoboxFold: z.object({ title: z.string(), rows: z.record(z.string(), infoValue) }).optional(),
    // 문서 상단에 붙일 내비게이션 박스 id (src/data/navboxes.yaml)
    navboxes: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    // true 면 "자리표시 문서" 배너를 띄운다. 실제 설정을 채우면 지우면 된다.
    placeholder: z.boolean().default(false),
    spoiler: z.boolean().default(false),
  }),
});

// 문서 상단 내비게이션 박스 정의
const navboxes = defineCollection({
  loader: file('src/data/navboxes.yaml'),
  schema: z.object({
    title: z.string(),
    image: z.string().optional(),
    // 이미지 대신 상단에 크게 쓸 글자 심볼 (예: 六甲惡魔)
    symbol: z.string().optional(),
    // 분류를 지정하면 그 분류 문서가 자동으로 목록에 들어간다
    category: z.string().optional(),
    groups: z.array(z.object({ label: z.string(), items: z.array(z.string()) })).default([]),
  }),
});

export const collections = { wiki, navboxes };
