// **[확정 기록]** 같은 검수 표시를 색깔 배지로 바꾼다.
// 지원: 확정 기록 / 진행 기록 / 정리 / 초안 / 미확인. 뒤에 " — 2025년 6월 1일" 처럼 날짜를 붙여도 된다.
import { visit } from 'unist-util-visit';

const KINDS = { '확정 기록': 'confirmed', '진행 기록': 'session', 정리: 'summary', '정사 보강': 'confirmed', 야화: 'yahwa', 찬편: 'chant', 초안: 'draft', 미확인: 'unverified' };
const RE = /^\[(확정 기록|진행 기록|정리|정사 보강|야화|찬편|초안|미확인)(?:\s*[—-]\s*(.+))?\]$/;

export default function remarkStatusBadge() {
  return (tree) => {
    visit(tree, 'strong', (node) => {
      if (node.children.length !== 1 || node.children[0].type !== 'text') return;
      const m = RE.exec(node.children[0].value.trim());
      if (!m) return;
      node.data = {
        hName: 'span',
        hProperties: { className: ['status', `status-${KINDS[m[1]]}`], title: '검수 표시' },
      };
      node.children = [{ type: 'text', value: m[2] ? `${m[1]} · ${m[2]}` : m[1] }];
    });
  };
}
