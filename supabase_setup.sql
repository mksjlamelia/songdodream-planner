-- 인천송도꿈유치원 업무·행사 통합관리 — 공용 DB 설정
-- Supabase > SQL Editor 에서 실행하세요.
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
