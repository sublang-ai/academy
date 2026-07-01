-- SPDX-License-Identifier: Apache-2.0
-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

-- Private storage bucket for course videos.
-- No storage.objects policies are defined, so anon/authenticated clients cannot
-- read or write objects directly. The server (service role) uploads objects and
-- issues short-lived signed URLs for signed-in viewers (see DR-001).

-- Upsert public=false so privacy holds even if a `videos` bucket already
-- exists; `do nothing` would leave a pre-existing public bucket public (DATA-4).
insert into storage.buckets (id, name, public)
values ('videos', 'videos', false)
on conflict (id) do update set public = excluded.public;
