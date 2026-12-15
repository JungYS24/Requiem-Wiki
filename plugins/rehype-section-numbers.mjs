// h2~h4 에 data-num="1.1." 속성을 붙인다. 번호는 CSS(attr)로 표시하므로 heading id/목차 텍스트에 섞이지 않는다.
// src/lib/wiki.ts 의 numberHeadings 와 같은 규칙.
import { visit } from 'unist-util-visit';

export default function rehypeSectionNumbers() {
  return (tree) => {
    const counters = [0, 0, 0];
    visit(tree, 'element', (node) => {
      const m = /^h([2-4])$/.exec(node.tagName);
      if (!m) return;
      const cls = node.properties?.className ?? [];
      if (node.properties?.id === 'footnote-label' || (Array.isArray(cls) && cls.includes('sr-only'))) return;
      const lvl = Number(m[1]) - 2;
      counters[lvl]++;
      for (let i = lvl + 1; i < counters.length; i++) counters[i] = 0;
      node.properties = node.properties || {};
      node.properties.dataNum = counters.slice(0, lvl + 1).map((n) => n || 1).join('.') + '.';
    });
  };
}
