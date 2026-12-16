// MDX/MD 본문의 [[문서]] 를 내부 링크로 바꾸는 remark 플러그인.
// 없는 문서는 나무위키처럼 빨간 링크(wikilink-missing)로 표시한다.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { visit, SKIP } from 'unist-util-visit';
import { parseWikiLinks, buildTitleMap, normalizeTitle, docHref, linkAnchor } from '../src/lib/wikilink-core.mjs';

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p);
    return /\.(md|mdx)$/.test(e.name) ? [p] : [];
  });
}

export function scanDocs(contentDir) {
  return walk(contentDir).map((file) => {
    const { data } = matter(fs.readFileSync(file, 'utf8'));
    return { title: data.title ?? path.basename(file).replace(/\.mdx?$/, ''), aliases: data.aliases ?? [] };
  });
}

export default function remarkWikiLink({ contentDir, base = '/' }) {
  return () => (tree) => {
    // dev 서버에서 새 문서를 바로 인식하도록 매번 다시 스캔한다 (문서 수천 개 전까지는 충분히 빠름).
    const titleMap = buildTitleMap(scanDocs(contentDir));
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index == null || parent.type === 'link') return;
      const links = parseWikiLinks(node.value);
      if (!links.length) return;
      const nodes = [];
      let last = 0;
      for (const l of links) {
        if (l.index > last) nodes.push({ type: 'text', value: node.value.slice(last, l.index) });
        const resolved = titleMap.get(normalizeTitle(l.target));
        const title = resolved ?? l.target;
        nodes.push({
          type: 'link',
          url: docHref(base, title, linkAnchor(titleMap, l)),
          title: resolved ? title : `${title} (아직 없는 문서)`,
          data: { hProperties: { className: resolved ? ['wikilink'] : ['wikilink', 'wikilink-missing'] } },
          children: [{ type: 'text', value: l.label ?? l.target }],
        });
        last = l.index + l.raw.length;
      }
      if (last < node.value.length) nodes.push({ type: 'text', value: node.value.slice(last) });
      parent.children.splice(index, 1, ...nodes);
      return [SKIP, index + nodes.length];
    });
  };
}
