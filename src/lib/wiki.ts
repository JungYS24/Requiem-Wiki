import { getCollection, type CollectionEntry } from 'astro:content';
import {
  parseWikiLinks, buildTitleMap, normalizeTitle, collectStrings, docHref, joinBase,
} from './wikilink-core.mjs';

export type Doc = CollectionEntry<'wiki'>;

export const ROOT_CATEGORY = '적명세계관';

/** 폴더(네임스페이스) → 기본 분류 이름 */
export const NAMESPACES: Record<string, string> = {
  overview: '개요',
  worlds: '차원',
  characters: '인물',
  organizations: '단체',
  lore: '설정',
  locations: '지역',
  timeline: '연표·사건',
};

export const base = import.meta.env.BASE_URL;
export const href = (path = '') => joinBase(base, path);
export const docUrl = (title: string, anchor?: string) => docHref(base, title, anchor);
export const categoryUrl = (name: string) => href(`분류/${name.split('/').map(encodeURIComponent).join('/')}/`);

export function namespaceOf(doc: Doc) {
  return doc.id.split('/')[0];
}

/** "인물" → "적명세계관/인물" 처럼 루트 분류를 붙인 전체 분류 이름 목록 */
export function categoriesOf(doc: Doc): string[] {
  const raw = doc.data.category ?? NAMESPACES[namespaceOf(doc)] ?? '미분류';
  const list = Array.isArray(raw) ? raw : [raw];
  return list.map((c) => (c.startsWith(`${ROOT_CATEGORY}/`) || c === ROOT_CATEGORY ? c : `${ROOT_CATEGORY}/${c}`));
}

let cache: { docs: Doc[]; titleMap: Map<string, string>; links: Map<string, Set<string>> } | null = null;

export async function wikiIndex() {
  if (cache && import.meta.env.PROD) return cache;
  const docs = (await getCollection('wiki')).sort((a, b) => a.data.title.localeCompare(b.data.title, 'ko'));
  const titleMap = buildTitleMap(docs.map((d) => ({ title: d.data.title, aliases: d.data.aliases })));
  // 문서 제목 → 이 문서가 링크하는 정식 제목 집합 (본문 + 인포박스)
  const links = new Map<string, Set<string>>();
  for (const d of docs) {
    const texts = [d.body ?? '', ...collectStrings(d.data.infobox ?? {})];
    const set = new Set<string>();
    for (const t of texts) {
      for (const l of parseWikiLinks(t)) {
        const resolved = titleMap.get(normalizeTitle(l.target));
        if (resolved && resolved !== d.data.title) set.add(resolved);
      }
    }
    links.set(d.data.title, set);
  }
  cache = { docs, titleMap, links };
  return cache;
}

export async function backlinksOf(title: string) {
  const { docs, links } = await wikiIndex();
  return docs.filter((d) => links.get(d.data.title)?.has(title));
}

/** 링크는 되어 있지만 아직 없는 문서 (작성 필요 목록) */
export async function wantedDocs() {
  const { docs, titleMap } = await wikiIndex();
  const wanted = new Map<string, Set<string>>();
  for (const d of docs) {
    const texts = [d.body ?? '', ...collectStrings(d.data.infobox ?? {})];
    for (const t of texts) for (const l of parseWikiLinks(t)) {
      if (!titleMap.has(normalizeTitle(l.target))) {
        if (!wanted.has(l.target)) wanted.set(l.target, new Set());
        wanted.get(l.target)!.add(d.data.title);
      }
    }
  }
  return [...wanted.entries()].sort((a, b) => b[1].size - a[1].size);
}

export async function categoryIndex() {
  const { docs } = await wikiIndex();
  const map = new Map<string, Doc[]>();
  for (const d of docs) for (const c of categoriesOf(d)) {
    // 상위 분류에도 등록: 적명세계관/인물/주연 → 적명세계관, 적명세계관/인물
    const parts = c.split('/');
    for (let i = 1; i <= parts.length; i++) {
      const key = parts.slice(0, i).join('/');
      const list = map.get(key) ?? [];
      if (!list.includes(d)) list.push(d);
      map.set(key, list);
    }
  }
  return map;
}

/** 1., 1.1., 1.1.1. 문단 번호 (h2~h4) */
export function numberHeadings<T extends { depth: number }>(headings: T[]) {
  const counters = [0, 0, 0];
  return headings
    .filter((h) => h.depth >= 2 && h.depth <= 4)
    .map((h) => {
      const lvl = h.depth - 2;
      counters[lvl]++;
      for (let i = lvl + 1; i < counters.length; i++) counters[i] = 0;
      const num = counters.slice(0, lvl + 1).map((n) => n || 1).join('.') + '.';
      return { ...h, num, level: lvl };
    });
}
