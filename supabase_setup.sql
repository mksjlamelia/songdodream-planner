-- 인천송도꿈유치원 업무·행사 통합관리 — 공용 DB 설정
-- Supabase > SQL Editor 에서 실행하세요. (여러 번 실행해도 안전합니다)
create table if not exists planner_docs (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

alter table planner_docs enable row level security;

drop policy if exists "planner read" on planner_docs;
drop policy if exists "planner write" on planner_docs;
drop policy if exists "planner update" on planner_docs;

create policy "planner read"   on planner_docs for select using (true);
create policy "planner write"  on planner_docs for insert with check (true);
create policy "planner update" on planner_docs for update using (true);

-- 앱은 로그인 없이 공개 키(publishable/anon)로 접속하므로 anon 역할 권한이 필요합니다.
-- (이 권한이 없으면 "permission denied for table planner_docs" 42501 오류가 납니다)
grant usage on schema public to anon;
grant select, insert, update on table public.planner_docs to anon;
