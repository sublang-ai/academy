// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

// Integration tests for the courses RLS invariants (DATA-2, DATA-3).
// Runs the real migration file against in-process Postgres (PGlite), so no
// Docker/Supabase stack is required. Storage-bucket privacy (DATA-4/DATA-7)
// needs the real Supabase stack; see storage-privacy.test.mjs.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const here = dirname(fileURLToPath(import.meta.url));
const coursesSql = readFileSync(
  join(here, "..", "supabase", "migrations", "20260701000000_courses.sql"),
  "utf8",
);

async function freshDb() {
  const db = new PGlite();
  // Supabase ships these roles; create them for a faithful local run.
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    grant usage on schema public to anon, authenticated;
  `);
  // Apply the real migration verbatim.
  await db.exec(coursesSql);
  // Seed one published and one draft course as the owner (bypasses RLS).
  await db.exec(`
    insert into public.courses (title, published) values ('Published', true);
    insert into public.courses (title, published) values ('Draft', false);
  `);
  // Simulate Supabase's permissive table grants so the tests prove RLS — not a
  // missing privilege — is what blocks client writes.
  await db.exec(`
    grant insert, update, delete on public.courses to anon, authenticated;
  `);
  return db;
}

async function asRole(db, role, fn) {
  await db.exec(`set role ${role};`);
  try {
    return await fn();
  } finally {
    await db.exec("reset role;");
  }
}

for (const role of ["anon", "authenticated"]) {
  test(`${role} reads only published courses (DATA-2)`, async () => {
    const db = await freshDb();
    await asRole(db, role, async () => {
      const res = await db.query("select title from public.courses;");
      assert.deepEqual(
        res.rows.map((r) => r.title),
        ["Published"],
      );
    });
    await db.close();
  });

  test(`${role} cannot insert courses (DATA-3)`, async () => {
    const db = await freshDb();
    await asRole(db, role, async () => {
      await assert.rejects(() =>
        db.query("insert into public.courses (title) values ('x');"),
      );
    });
    await db.close();
  });

  test(`${role} cannot update courses (DATA-3)`, async () => {
    const db = await freshDb();
    await asRole(db, role, async () => {
      const res = await db.query(
        "update public.courses set title = 'y' returning id;",
      );
      // No UPDATE policy → zero rows are visible to update (no error).
      assert.equal(res.rows.length, 0);
    });
    await db.close();
  });

  test(`${role} cannot delete courses (DATA-3)`, async () => {
    const db = await freshDb();
    await asRole(db, role, async () => {
      const res = await db.query("delete from public.courses returning id;");
      // No DELETE policy → zero rows are visible to delete (no error).
      assert.equal(res.rows.length, 0);
    });
    await db.close();
  });
}

test("service role (owner, RLS bypass) sees all and can insert", async () => {
  const db = await freshDb();
  const all = await db.query(
    "select title from public.courses order by title;",
  );
  assert.deepEqual(
    all.rows.map((r) => r.title),
    ["Draft", "Published"],
  );
  await db.query("insert into public.courses (title) values ('New');");
  const after = await db.query("select count(*)::int as n from public.courses;");
  assert.equal(after.rows[0].n, 3);
  await db.close();
});
