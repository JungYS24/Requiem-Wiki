import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const scalar = z.union([z.string(), z.number()]);
const cellValue = z.union([scalar, z.array(scalar)]);
// 값에 객체를 주면 하위 행이 된다. 예) 성우: { 한국어: "...", 일본어: "..." }
const infoValue = z.union([cellValue, z.record(z.string(), cellValue)]);
const imageItem = z.object({ src: z.string(), caption: z.string().optional(), cropSquare: z.boolean().optional() });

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
    // 세력표 바깥 문서 상단의 독립 삽화
    leadImage: imageItem.optional(),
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
    // ' · ' 로 나눈 이름마다 같은 제목·별칭의 문서로 자동 연결. 이름이 다르면 [[문서|표시]] 로 직접 지정
    title: z.string(),
    image: z.string().optional(),
    // 세력 전용 삽화는 펼친 세력표 안에서 원본 비율로 표시한다.
    illustration: imageItem.optional(),
    // 이미지 대신 상단에 크게 쓸 글자 심볼 (예: 六甲惡魔)
    symbol: z.string().optional(),
    // 펼친 세력표 맨 위 한 줄 (예: 검은 줄에 청록색 ??? → 메제펠리스)
    banner: z.object({ text: z.string(), link: z.string().optional(), color: z.string().optional(), bg: z.string().optional() }).optional(),
    // 분류를 지정하면 그 분류 문서가 자동으로 목록에 들어간다
    category: z.string().optional(),
    groups: z.array(z.object({ label: z.string(), items: z.array(z.string()) })).default([]),
    // 서열형 명부: 정해진 순서대로 칭호·문자 문장·인물명을 한 줄로 표시.
    rankings: z.array(z.object({
      label: z.string(),
      members: z.array(z.object({
        rank: z.number().int().positive(),
        role: z.string(),
        seal: z.string(),
        color: z.string().optional(), // 문자 문장의 퍼스널 컬러
        name: z.string(),
      })).min(1),
    })).default([]),
    // 21 아르카나: 00, 01~20, 21의 카드 슬롯 (역사적 명부와 별개)
    arcanaSlots: z.array(z.object({
      number: z.string(), role: z.string(), name: z.string(),
      image: z.string().optional(), focus: z.string().optional(), crossed: z.boolean().default(false),
      tone: z.enum(['teal']).optional(), note: z.string().optional(),
    })).default([]),
    // 대표 세력용 색 테마 (CSS 색 값). 비우면 기본 버건디 테마
    theme: z.object({
      border: z.string(),          // 테두리·구분선
      head: z.string(),            // 머리·소제목 배경
      body: z.string().optional(), // 카드 배경
      title: z.string(),           // 제목·이름 글자색 (linear-gradient(...) 이면 그라데이션 글자)
      accent: z.string().optional(), // 이명·부가 글자색
    }).optional(),
    // 인물 카드 단 (나무위키 세력 틀처럼 일러스트를 잘라 보여 줌)
    cardImages: z.boolean().default(true), // false 면 인물 카드에 일러스트 없이 글자만
    epithetQuotes: z.boolean().default(true), // false 면 이명을 따옴표 없이 표시
    sections: z.array(z.object({
      label: z.string().optional(),  // 비우면 소제목 줄 없이 카드만
      textOnly: z.boolean().default(false), // true 면 이 단만 일러스트 없이 글자만
      cols: z.number().int().positive().optional(), // 카드 열 수 고정. 모바일에서도 유지 (비우면 장수에 따라 자동)
      cards: z.array(z.object({
        name: z.string(),              // [[문서]] 링크 가능
        epithet: z.string().optional(), // '거울의 악마' 처럼 위에 붙는 이명
        sub: z.string().optional(),     // 아래 줄 (서열·소속 등)
        caption: z.string().optional(), // 칸 맨 아래 어두운 띠에 작은 회색 글씨로 넣는 칭호
        note: z.string().optional(),    // sub 아래 빨간 글자 칭호
        aide: z.string().optional(),    // 이름 아래에 작게 '보좌 : 이름'
        image: z.string().optional(),   // 없으면 빈 초상
        focus: z.string().optional(),   // 자르는 위치 (object-position), 기본 '50% 20%'
        color: z.string().regex(/^#[0-9a-f]{6}$/i).optional(), // 상징색 (#rrggbb). 이름칸을 이 색으로 채움
        under: z.array(z.object({       // 같은 카드 아래에 붙는 하위 줄 (예: 본좌 밑의 보좌)
          name: z.string(),
          epithet: z.string().optional(),
          sub: z.string().optional(),
        })).default([]),
      })),
    })).default([]),
  }),
});

export const collections = { wiki, navboxes };
