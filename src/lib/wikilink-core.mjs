// [[문서]] / [[문서|표시 텍스트]] / [[문서#문단]] / [[문서#문단|표시 텍스트]] 공용 파서.
// 노드(remark 플러그인)와 Astro 페이지 양쪽에서 import 한다.

import { slug } from 'github-slugger';

export const WIKILINK_RE = /\[\[([^\[\]|#]+)(?:#([^\[\]|]+))?(?:\|([^\[\]]+))?\]\]/g;

export function parseWikiLinks(text) {
  const out = [];
  if (typeof text !== 'string') return out;
  for (const m of text.matchAll(WIKILINK_RE)) {
    out.push({
      raw: m[0],
      index: m.index,
      // 표 안에서는 [[문서\|표시]] 처럼 | 를 이스케이프하므로 끝의 \ 를 뗀다
      target: m[1].replace(/\\$/, '').trim(),
      anchor: m[2]?.replace(/\\$/, '').trim() || null,
      label: m[3]?.trim() || null,
    });
  }
  return out;
}

export function normalizeTitle(t) {
  return String(t).trim().replace(/\s+/g, ' ');
}

/** 별칭 "이름#문단" 을 { name, anchor } 로 나눈다. 문단이 있으면 그 문단으로 넘겨주는 넘겨주기 별칭이다. */
export function splitAlias(a) {
  const i = String(a).indexOf('#');
  return i < 0 ? { name: String(a), anchor: null } : { name: String(a).slice(0, i), anchor: String(a).slice(i + 1).trim() || null };
}

/** 문서 목록({title, aliases})으로 제목·별칭 → 정식 제목 맵을 만든다.
 *  "이름#문단" 별칭은 map.anchors 에 문단을 기록해, [[이름]] 링크가 그 문단으로 가게 한다. */
export function buildTitleMap(docs) {
  const map = new Map();
  map.anchors = new Map();
  for (const d of docs) map.set(normalizeTitle(d.title), d.title);
  for (const d of docs) {
    for (const a of d.aliases ?? []) {
      const { name, anchor } = splitAlias(a);
      const k = normalizeTitle(name);
      if (!map.has(k)) {
        map.set(k, d.title);
        if (anchor) map.anchors.set(k, anchor);
      }
    }
  }
  return map;
}

/** 링크의 문단: 직접 쓴 #문단이 우선, 없으면 넘겨주기 별칭의 문단. */
export function linkAnchor(titleMap, l) {
  return l.anchor ?? titleMap.anchors?.get(normalizeTitle(l.target)) ?? null;
}

export function joinBase(base, path) {
  const b = (base || '/').replace(/\/+$/, '');
  return `${b}/${path.replace(/^\/+/, '')}`;
}

/** 문단 이름은 본문 제목의 id 와 같은 규칙(github-slugger)으로 바꾼다. 띄어쓰기는 - 가 된다. */
export function docHref(base, title, anchor) {
  return joinBase(base, `w/${encodeURIComponent(title)}/`) + (anchor ? `#${encodeURIComponent(slug(anchor))}` : '');
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** 인포박스처럼 프런트매터 문자열 안의 [[링크]]를 HTML로 바꾼다. */
export function wikiTextToHtml(text, titleMap, base) {
  const s = String(text);
  let html = '';
  let last = 0;
  for (const l of parseWikiLinks(s)) {
    html += esc(s.slice(last, l.index));
    const resolved = titleMap.get(normalizeTitle(l.target));
    const title = resolved ?? l.target;
    const label = l.label ?? l.target;
    const cls = resolved ? 'wikilink' : 'wikilink wikilink-missing';
    const tip = resolved ? title : `${title} (아직 없는 문서)`;
    html += `<a class="${cls}" href="${esc(docHref(base, title, linkAnchor(titleMap, l)))}" title="${esc(tip)}">${esc(label)}</a>`;
    last = l.index + l.raw.length;
  }
  return html + esc(s.slice(last));
}

/** 객체/배열/문자열 안의 모든 문자열 값을 모은다 (인포박스 역링크 추출용). */
export function collectStrings(v, acc = []) {
  if (typeof v === 'string') acc.push(v);
  else if (Array.isArray(v)) v.forEach((x) => collectStrings(x, acc));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => collectStrings(x, acc));
  return acc;
}
