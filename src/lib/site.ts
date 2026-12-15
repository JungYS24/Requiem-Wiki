import { execFileSync } from 'node:child_process';

// [편집]·[역사] 버튼이 가리킬 저장소. 다른 저장소로 옮기면 REPO_URL 환경 변수나 이 값을 바꾸면 된다.
export const REPO_URL = (import.meta.env.REPO_URL as string | undefined) ?? 'https://github.com/JungYS24/Requiem-Wiki';
export const REPO_BRANCH = 'main';

export const editUrl = (filePath: string) => `${REPO_URL}/edit/${REPO_BRANCH}/${filePath}`;
export const historyUrl = (filePath: string) => `${REPO_URL}/commits/${REPO_BRANCH}/${filePath}`;

/** Git 마지막 커밋 시각 (없으면 null). CI 에서는 fetch-depth: 0 으로 체크아웃해야 정확하다. */
export function lastModified(filePath: string): Date | null {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', filePath], { encoding: 'utf8' }).trim();
    return out ? new Date(out) : null;
  } catch {
    return null;
  }
}

export function formatKST(d: Date) {
  const k = new Date(d.getTime() + 9 * 3600 * 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${k.getUTCFullYear()}-${p(k.getUTCMonth() + 1)}-${p(k.getUTCDate())} ${p(k.getUTCHours())}:${p(k.getUTCMinutes())}:${p(k.getUTCSeconds())}`;
}
