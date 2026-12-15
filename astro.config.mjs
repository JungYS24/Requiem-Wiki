import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import remarkWikiLink from './plugins/remark-wikilink.mjs';
import rehypeSectionNumbers from './plugins/rehype-section-numbers.mjs';
import remarkStatusBadge from './plugins/remark-status-badge.mjs';

// GitHub Pages 프로젝트 페이지로 배포할 때는 BASE_PATH=/저장소이름/ 으로 빌드한다.
const base = process.env.BASE_PATH || '/';
const contentDir = fileURLToPath(new URL('./src/content', import.meta.url));

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base,
  trailingSlash: 'always',
  integrations: [mdx()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkWikiLink({ contentDir, base }), remarkStatusBadge],
      rehypePlugins: [rehypeSectionNumbers],
      remarkRehype: { footnoteLabel: '각주', footnoteBackLabel: (i) => `${i + 1}번 각주로 돌아가기` },
    }),
  },
  vite: { plugins: [tailwindcss()] },
});
