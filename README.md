# 레퀴엠 위키

적명세계관 설정을 나무위키 스타일로 정리하는 정적 위키입니다. Astro + MDX 기반이라 서버 없이 GitHub Pages 등에 올릴 수 있습니다.

## 실행

```bash
npm install
npm run dev        # http://localhost:4321 에서 미리보기 (문서 저장 시 자동 반영)
npm run build      # dist/ 에 정적 사이트 생성
```

`npm run build` 는 Astro 빌드 후 Pagefind 로 본문 검색 색인(`dist/pagefind/`)까지 만듭니다. 본문 검색은 `npm run dev` 에서는 동작하지 않고, 빌드 후 `npm run preview` 나 배포본에서 확인할 수 있습니다.

## 배포 (GitHub Pages)

`main` 브랜치에 푸시하면 `.github/workflows/deploy.yml` 이 자동으로 빌드·배포합니다.
처음 한 번만 저장소 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 바꿔 주세요.
하위 경로(`/저장소이름/`)는 워크플로가 자동으로 맞춥니다. 직접 빌드할 때는 `BASE_PATH=/저장소이름/ npm run build`.

## 문서 쓰기

```bash
npm run new -- 인물 "인물 이름"     # templates/인물.mdx 로 src/content/characters/인물 이름.mdx 생성
npm run new -- 단체 "단체 이름"
npm run new -- 설정 "용어 이름"     # 지역, 연표 도 가능
```

| 폴더 (`src/content/`) | 내용 | 기본 분류 |
| --- | --- | --- |
| `overview/` | 세계관 개요, 편집 기준 | 적명세계관/개요 |
| `worlds/` | 차원·세계 | 적명세계관/차원 |
| `characters/` | 인물 | 적명세계관/인물 |
| `organizations/` | 단체·세력 | 적명세계관/단체 |
| `lore/` | 규칙·능력 체계·용어 | 적명세계관/설정 |
| `locations/` | 지역·거점 | 적명세계관/지역 |
| `timeline/` | 연표·사건·시나리오 | 적명세계관/연표·사건 |

문서 URL은 파일 이름이 아니라 프런트매터의 `title` 로 정해집니다 (`/w/문서 제목/`).

### 문법

| 쓰는 법 | 결과 |
| --- | --- |
| `[[샘플 인물 A]]` | 내부 링크. 없는 문서는 빨간 링크로 표시되고 '작성 필요' 목록에 올라감 |
| `[[샘플 인물 A\|표시할 글]]` | 다른 글자로 보이는 링크 |
| `[[샘플 인물 A#능력]]` | 특정 문단으로 링크 |
| `[[별칭]]` | `aliases` 에 적은 이름으로도 링크됨 |
| `## 제목` / `### 소제목` | 자동 번호(1., 1.1.) + 목차. 제목을 누르면 문단 접기 |
| `본문[^1]` + `[^1]: 각주 내용` | [1] 각주. 마우스를 올리면 툴팁 |
| `~~취소선~~` | 취소선 |
| `<Fold title="연표">…</Fold>` | 접기 블록. `spoiler` 를 붙이면 스포일러 표시, `open` 은 처음부터 펼침 |
| `<Notice type="warn">…</Notice>` | 안내 틀 (info / warn / spoiler) |
| `<Gallery items={[{ src: "/images/a.webp", caption: "설정화" }]} />` | 이미지 갤러리 표 (캡션 포함, 최대 4열) |
| `> 첫 줄` 다음 줄에 `> 둘째 줄` | 인용 대사 블록 (줄바꿈 유지) |
| `<ruby>이름<rt>읽는 법</rt></ruby>` | 윗첨자 읽기 표기 |

`**[확정 기록]**` · `**[진행 기록]**` · `**[정리]**` · `**[초안]**` · `**[미확인]**` 은 색깔 배지로 바뀝니다. 날짜는 `**[확정 기록 — 2025년 6월 1일]**`.

주의할 점 두 가지:
- 표 안에서 `[[문서|표시]]` 를 쓸 때는 `|` 가 칸 구분자로 읽히므로 `[[문서\|표시]]` 로 적습니다.
- `[[문서]](설명)` 처럼 링크 바로 뒤에 괄호를 붙이면 마크다운 링크로 잘못 읽힙니다. `[[문서]] (설명)` 처럼 한 칸 띄웁니다.

`<Fold>` 안에서 마크다운을 쓰려면 여는 태그 다음과 닫는 태그 앞에 빈 줄을 두세요.

### 프런트매터

```yaml
title: "문서 제목"          # 필수. URL·링크 대상
aliases: ["이명", "약칭"]
summary: "한 줄 소개"       # 목록과 검색 결과에 표시
category: "인물/주연"       # 선택. 생략하면 폴더 기준. 여러 개면 배열
infobox:                    # 우측 요약표. 값 안에서도 [[링크]] 사용 가능, 배열은 줄바꿈
  소속: "[[단체]]"
  주요인물: ["[[인물A]]", "[[인물B]]"]
  신체: { 키: "177cm", 체중: "68kg" }   # 객체로 쓰면 하위 행
infoboxTitle: "표 제목"     # 선택
infoboxSubtitles: ["원어 표기", "영문 표기"]   # 인포박스 제목 아래 줄
images:                     # 대표 이미지. 여러 장이면 탭 전환. public/images/ 에 넣기
  - { src: "/images/파일.webp", caption: "원작 이미지" }
infoboxFold:                # 인포박스 맨 아래 [ 접기 행 ]
  title: "공식 능력치"
  rows: { 힘: "A", 지능: "B" }
navboxes: ["등장인물"]      # 문서 상단 펼치기·접기 박스 (src/data/navboxes.yaml 의 id)
spoiler: true               # 문서 상단 스포일러 경고
placeholder: true           # 샘플 문서 표시. 실제 설정을 채우면 지우기
```

## 페이지

- `/` 대문, `/모든문서/`, `/분류/`(분류 트리), `/작성필요/`(링크는 있는데 아직 없는 문서)
- 문서 상단에 Git 기록 기준 '최근 수정 시각'과 GitHub [편집]·[역사] 버튼이, 각 문단 제목 오른쪽에 [편집] 링크가 붙습니다.
- 각 문서 하단에 '이 문서를 링크한 문서'(역링크)가 본문과 인포박스 링크 기준으로 자동 생성됩니다.
- 상단 검색창은 문서 제목·별칭 검색(초성 검색 지원). 결과 맨 아래 '본문에서 검색'이나 `/검색/` 페이지에서 Pagefind 본문 검색을 할 수 있습니다.

## 구조

```
plugins/remark-wikilink.mjs        [[링크]] → <a> 변환 (빌드 시)
plugins/rehype-section-numbers.mjs 문단 번호
src/lib/wikilink-core.mjs          링크 파서 (공용)
src/lib/wiki.ts                    문서 색인·역링크·분류
src/components/                    Infobox, Toc, Fold, Notice
src/pages/w/[title].astro          문서 페이지
templates/                         새 문서 템플릿
```

## 인수인계

새 집필자는 [HANDOFF.md](HANDOFF.md)를 먼저 읽는다.
