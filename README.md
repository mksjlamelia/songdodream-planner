# 인천송도꿈유치원 업무·행사 통합관리

한 번 입력하면 **네 가지 양식**이 자동으로 만들어지고, 각 양식을 **한글(.hwpx)** 파일로 내려받아 한컴오피스에서 바로 편집할 수 있는 웹앱입니다. 로그인 없이 링크만 열면 됩니다.

- 주소: https://mksjlamelia.github.io/songdodream-planner/
- 저장: 브라우저(localStorage) 자동 저장 + JSON 백업/복원
- 공유: **원내 공용 DB(Supabase)가 기본으로 연결**되어 있어, 링크만 열면 로그인·설정 없이 여러 선생님이 같은 자료를 함께 사용

## 네 가지 양식

| 탭 | 내용 |
| --- | --- |
| 부서별 협의자료 | 부서/학년/실별 **전월 평가 · 당월 계획**(행사 및 업무 + 공문), 하단 관리자 전달사항 |
| 월중 행사 계획 (달력) | 일~토 7열 달력에 일정 자동 배치, 하단 비고 |
| 월중 행사 계획 (일자표) | 일 · 요일 · 국가행사 · 주요 행사 · 대상 · 담당자 표, 하단 비고 |
| 주간 업무 알림 | 주차 선택(1주~5주) 후 날짜(월~금+다음 주 월) × 부서/학년/실 표, 하단 전달사항 |

## 입력 항목

기준 월, 부서/학년/실(14종), 항목 유형(행사 및 업무·공문·전달사항), 회기 구분(당월 계획·전월 평가), 날짜(기간/날짜 미정), 시간, 장소, 제목, 대상, 담당자, **월중 행사표에 표시** 체크.

- 달력·일자표·주간표에는 `월중 행사표에 표시`를 체크한 **당월 계획** 일정만 나옵니다. (공문은 체크를 풀어 두면 협의자료에만 표시)
- 3일 이하 기간 일정은 매일, 그보다 긴 일정은 시작일·종료일에 표시됩니다.
- 표의 일정을 누르면 바로 수정, 상단 **목록 편집**에서 검색·삭제할 수 있습니다.

## 한글 파일

- 상단 **[한글(.hwpx) 다운로드]** : 지금 보고 있는 탭을 한글/한컴오피에서 바로 열리는 OWPML 표준 ZIP으로 만들어 내려받습니다.
  - 들어가는 파일: `mimetype`, `version.xml`, `settings.xml`, `META-INF/container.xml`·`manifest.xml`·`container.rdf`, `Contents/content.hpf`·`header.xml`·`section0.xml`, `Preview/PrvText.txt`
  - 용지: **달력형만 A4 가로**, 부서별 협의자료·일자표·주간 알림은 **A4 세로** (표 폭도 본문 폭에 맞춰 조정됩니다)
  - 부서별 협의자료의 항목은 **날짜순(시작일 → 종료일 → 시간)** 으로 자동 정렬됩니다.
- **[인쇄 / PDF]** : A4 가로에 맞춰 인쇄합니다. (브라우저 인쇄 대화상자에서 'PDF로 저장' 선택)

## 전월 계획 → 이번 달 평가 자동 이월

달을 새로 열면 **직전 달의 '당월 계획' 항목이 이번 달 '전월 평가'로 자동으로 채워집니다.** 선생님은 평가·반성만 적거나 고치면 됩니다.

- 부서·제목·날짜·시간·장소·대상·담당자가 그대로 넘어가고, 평가 항목은 달력·일자표에는 나오지 않습니다.
- 이월 항목 ID는 `carry_<원래ID>_to_<달>` 로 정해져 있어, **두 선생님이 같은 달을 동시에 열어도 같은 항목이 두 번 생기지 않고 한 건으로 합쳐집니다.**
- 이미 손으로 적어 둔 평가(부서·제목·날짜가 같은 항목)가 있으면 그 항목은 그대로 두고 새로 만들지 않습니다.
- 한 번 채운 달은 다시 채우지 않으므로, 지운 평가가 되살아나지 않습니다. 직전 달 계획을 나중에 더 넣었다면 부서별 협의자료 화면의 **[전월 계획 불러오기]** 로 빠진 항목만 다시 채울 수 있습니다.

## 여러 선생님이 동시에 입력할 때

공용 DB와 맞추는 방식은 **항목 단위 3방향 병합(item-level 3-way merge) + 충돌 시 자동 재시도**입니다.

- 저장할 때마다 **서버 최신 자료를 먼저 읽고**, 마지막으로 맞춰 둔 상태를 기준으로 **내가 바꾼 항목만** 서버 자료 위에 얹습니다.
- 그래서 안내를 받고 여러 부서 선생님이 같은 시각에 입력해도 서로 다른 항목은 **한 건도 사라지지 않고 모두 남습니다**. (예: A 선생님 12/5 과학행사 + B 선생님 12/8 안전교육)
- 같은 항목 하나를 동시에 고친 경우에만 나중에 저장한 쪽이 이깁니다. 서로 다른 칸(제목/담당 등)을 고쳤다면 두 변경이 함께 남습니다.
- 저장 순간에 다른 사람이 먼저 저장해 충돌하면, 최신 자료를 다시 읽어 병합한 뒤 **최대 5회까지 자동으로 다시 저장**합니다.
- 12초 자동 맞추기 때도 아직 못 올린 내 입력이 있으면 덮어쓰지 않고 병합해서 보여 줍니다.
- 기준 상태(`updated_at`)는 브라우저(`localStorage`)에 함께 남겨 새로 고침해도 이어집니다.

## 공용 DB(Supabase) 연결

### 기본값 (원내 공용 DB)

앱에는 원내 공용 DB 설정이 기본으로 들어 있습니다(`js/core.js`의 `DEFAULT_CLOUD`).

- 링크만 열면 자동으로 연결되어, 12초마다 다른 선생님의 입력과 맞춰집니다.
- 화면 아래 상태줄에 **공용 DB 공유 중 · 원내 공용** 이라고 나오면 정상입니다.
- 설정(⚙)에서 **연결 해제**를 누른 브라우저는 기본 DB로 다시 붙지 않고 이 브라우저에만 저장됩니다. 다시 쓰려면 **기본 공용 DB로 연결**을 누르세요.
- **공용 DB 표 없음 · 설정 확인** 이라고 나오면 아래 SQL을 아직 실행하지 않은 것입니다.

### 표 만들기 (처음 한 번만)

1. https://supabase.com 에서 프로젝트를 엽니다.
2. SQL Editor에서 아래를 실행합니다.

```sql
create table if not exists planner_docs (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table planner_docs enable row level security;
drop policy if exists "planner read"   on planner_docs;
drop policy if exists "planner write"  on planner_docs;
drop policy if exists "planner update" on planner_docs;
create policy "planner read"   on planner_docs for select using (true);
create policy "planner write"  on planner_docs for insert with check (true);
create policy "planner update" on planner_docs for update using (true);
grant usage on schema public to anon;
grant select, insert, update on table public.planner_docs to anon;
```

> `grant ... to anon` 두 줄이 빠지면 `permission denied for table planner_docs`(42501) 오류가 납니다. 로그인 없이 공개 키로 접속하는 앱이라 anon 역할 권한이 꼭 필요합니다.

3. 다른 프로젝트를 쓰려면 Project Settings → API Keys에서 **Project URL**과 **Publishable key**(`sb_publishable_...`) 또는 legacy **anon public**(`eyJ...`)을 복사해 앱의 ⚙ 설정에 넣고 **연결하기**를 누릅니다.
4. 주소를 미리 넣어 배포하려면 `?supabaseUrl=...&supabaseAnonKey=...` 를 붙여 접속하면 그 설정이 브라우저에 저장됩니다.

> 참고: 키(`sb_publishable_...`)는 공개용 키라 브라우저 코드에 넣어도 되지만, 주소와 키를 아는 사람은 누구나 이 자료를 읽고 고칠 수 있습니다(표 정책이 공개 읽기·쓰기). 주소를 아는 사람만 접근하도록 쓰거나, 필요하면 Supabase Auth·RLS 정책을 추가하세요.

## 처음 들어 있는 자료

2026년 12월 자료를 원본에서 옮겨 넣었습니다.

- `2026학년도 11월 교육과정위원회 협의 및 12월 행사 계획` PDF(1~5쪽)
- 월중 행사 계획 달력 사진(IMG_1084), 12월 1주 업무 알림 사진(IMG_1111)

일부 손글씨로 적힌 출장(복무) 항목은 판독이 어려워 넣지 않았습니다. 필요하면 **일정 입력**으로 추가하세요.

**예시 자료로 되돌리기**는 ⚙ 설정 안에 있습니다.

## 파일 구성

```
index.html            화면 뼈대
assets/app.css        디자인·인쇄 스타일
js/core.js            상수·날짜 도구·저장소(localStorage, Supabase 동기화)
js/views.js           네 가지 양식 렌더링
js/hwpx.js            한글(.hwpx) 생성 (ZIP 직접 작성)
js/hwpx-header.js     HWPX 서식 정의(글꼴·문단·테두리)
js/seed.js            2026년 12월 초기 자료
```

## 배포

```bash
# 1) 빈 공개 저장소를 만든 뒤 (GitHub 웹에서 만들거나, 권한이 있으면 아래 명령)
gh repo create songdo-kkum-planner --public --source=. --remote=origin --push

# 2) GitHub Pages 켜기 (main 브랜치 루트)
gh api -X POST repos/mksjlamelia/songdo-kkum-planner/pages \
  -f 'source[branch]=main' -f 'source[path]=/'
```

주소는 `https://mksjlamelia.github.io/songdodream-planner/` 입니다.

## 배포 없이 쓰기 (한 파일 버전)

`dist/인천송도꿈유치원_업무행사_통합관리.html` 은 CSS·JS·자료를 모두 한 파일에 담은 버전입니다.
PC에서 더블클릭하면 인터넷 없이도 열립니다. (브라우저 저장 기능은 서버 주소로 열 때 가장 안정적입니다.)

## 갱신 방법

파일을 고친 뒤 `main` 브랜치에 push하면 GitHub Pages가 1분 안에 반영합니다.
