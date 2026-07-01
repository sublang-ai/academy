-- SPDX-License-Identifier: Apache-2.0
-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

-- Courses catalog: table + row level security.
-- Assumes the Supabase roles `anon` and `authenticated` already exist.

create table if not exists public.courses (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  video_path  text,
  published   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.courses enable row level security;

-- Read: anyone (anonymous or signed-in) may read only published courses.
create policy courses_select_published
  on public.courses
  for select
  to anon, authenticated
  using (published = true);

-- Write: no insert/update/delete policies exist for anon/authenticated, so all
-- client writes are denied by RLS. Admin writes run server-side with the
-- service role, which bypasses RLS (see DR-001).
grant select on public.courses to anon, authenticated;
