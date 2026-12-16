// [[문서]] / [[문서|표시 텍스트]] / [[문서#문단]] / [[문서#문단|표시 텍스트]] 공용 파서.
// 노드(remark 플러그인)와 Astro 페이지 양쪽에서 import 한다.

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

/** 문서 목록({title, aliases})으로 제목·별칭 → 정식 제목 맵을 만든다. */
export function buildTitleMap(docs) {
  const map = new Map();
  for (const d of docs) map.set(normalizeTitle(d.title), d.title);
  for (const d of docs) {
    for (const a of d.aliases ?? []) {
      const k = normalizeTitle(a);
      if (!map.has(k)) map.set(k, d.title);
    }
  }
  return map;
}

export function joinBase(base, path) {
  const b = (base || '/').replace(/\/+$/, '');
  return `${b}/${path.replace(/^\/+/, '')}`;
}

export function docHref(base, title, anchor) {
  return joinBase(base, `w/${encodeURIComponent(title)}/`) + (anchor ? `#${encodeURIComponent(anchor)}` : '');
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
    html += `<a class="${cls}" href="${esc(docHref(base, title, l.anchor))}" title="${esc(tip)}">${esc(label)}</a>`;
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
