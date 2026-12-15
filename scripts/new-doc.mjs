// 새 문서 만들기:  npm run new -- 인물 "문서 제목" [파일이름]
// 종류: 인물 | 단체 | 설정 | 지역 | 연표
import fs from 'node:fs';
import path from 'node:path';

const [kind, title, fileArg] = process.argv.slice(2);
const MAP = {
  인물: ['characters', '인물.mdx'],
  단체: ['organizations', '단체.mdx'],
  설정: ['lore', '설정·지역·사건.mdx'],
  지역: ['locations', '설정·지역·사건.mdx'],
  연표: ['timeline', '설정·지역·사건.mdx'],
  차원: ['worlds', '설정·지역·사건.mdx'],
};
if (!MAP[kind] || !title) {
  console.log('사용법: npm run new -- <인물|단체|설정|지역|연표|차원> "문서 제목" [파일이름]');
  process.exit(1);
}
const [dir, tpl] = MAP[kind];
const file = (fileArg || title).replace(/[\\/:*?"<>|]/g, '').trim() + '.mdx';
const dest = path.join('src/content', dir, file);
if (fs.existsSync(dest)) { console.error(`이미 있음: ${dest}`); process.exit(1); }
const body = fs.readFileSync(path.join('templates', tpl), 'utf8')
  .replace(/^#.*\n/m, '')
  .replace(/^title: ".*"$/m, `title: "${title.replace(/"/g, '\\"')}"`);
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, body);
console.log(`생성됨: ${dest}`);
