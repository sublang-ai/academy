// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

// Integration test for the course catalog data contract (CATALOG-7, CATALOG-8):
// the published-only, newest-first read via the anon client that the catalog
// pages use, and RLS hiding an unpublished course fetched by id. Requires a real
// Supabase project; skipped when env vars are absent. Page rendering and the
// not-found route are verified by the browser-driven e2e smoke.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const skip =
  url && anonKey && serviceKey
    ? false
    : "requires NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY";

test(
  "catalog: anon reads only published, newest first; draft hidden by id (CATALOG-7/8)",
  { skip },
  async () => {
    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false },
    });
    const anon = createClient(url, anonKey, {
      auth: { persistSession: false },
    });

    const tag = `catalog-check-${Date.now()}`;
    const older = new Date(Date.now() - 60_000).toISOString();
    const newer = new Date().toISOString();

    const seeded = await admin
      .from("courses")
      .insert([
        { title: `${tag}-old`, published: true, created_at: older },
        { title: `${tag}-new`, published: true, created_at: newer },
        { title: `${tag}-draft`, published: false },
      ])
      .select("id, title");
    assert.equal(seeded.error, null, "seed courses");
    const ids = seeded.data.map((c) => c.id);
    const draftId = seeded.data.find((c) => c.title === `${tag}-draft`).id;

    try {
      // CATALOG-7: the catalog query returns only published rows, newest first.
      const list = await anon
        .from("courses")
        .select("title")
        .eq("published", true)
        .like("title", `${tag}-%`)
        .order("created_at", { ascending: false });
      assert.equal(list.error, null);
      assert.deepEqual(
        list.data.map((c) => c.title),
        [`${tag}-new`, `${tag}-old`],
        "published only, newest first",
      );

      // CATALOG-8: fetching the unpublished course by id returns no row (RLS).
      const draft = await anon
        .from("courses")
        .select("id")
        .eq("id", draftId)
        .maybeSingle();
      assert.equal(draft.data, null, "draft hidden from anon by id");
    } finally {
      await admin.from("courses").delete().in("id", ids);
    }
  },
);
