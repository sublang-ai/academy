// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

// Integration test for the private videos bucket (DATA-4, DATA-7).
// Requires a real Supabase project; when its env vars are absent the test is
// skipped (not failed), so `npm test` reports the check as skipped rather than
// silently omitting it.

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
  "private videos bucket denies direct download to anon and logged-in; signed URL works (DATA-4/DATA-7)",
  { skip },
  async () => {
    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false },
    });

    // Ensure the private bucket exists (ignore error if it already does).
    await admin.storage
      .createBucket("videos", { public: false })
      .catch(() => {});

    const path = `access-check/${Date.now()}.txt`;
    const email = `privacy-check-${Date.now()}@example.com`;
    const password = "Test-Password-123456";
    let userId;

    const upload = await admin.storage
      .from("videos")
      .upload(path, new Blob(["hello"], { type: "text/plain" }), {
        upsert: true,
      });
    assert.equal(upload.error, null, "service role can upload");

    try {
      // Anonymous client: direct download must be denied (no object policy).
      // If the bucket were public this would succeed and fail the assertion.
      const anon = createClient(url, anonKey, {
        auth: { persistSession: false },
      });
      const anonDownload = await anon.storage.from("videos").download(path);
      assert.ok(anonDownload.error, "anon download should be rejected");

      // Logged-in client: direct download must also be denied. DATA-7 covers
      // anon *and* authenticated, so a policy granting authenticated read
      // (which anon-only testing would miss) must fail here.
      const created = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      assert.equal(created.error, null, "create test user");
      userId = created.data.user.id;

      const authed = createClient(url, anonKey, {
        auth: { persistSession: false },
      });
      const signIn = await authed.auth.signInWithPassword({ email, password });
      assert.equal(signIn.error, null, "sign in test user");
      const authedDownload = await authed.storage
        .from("videos")
        .download(path);
      assert.ok(
        authedDownload.error,
        "authenticated download should be rejected",
      );

      // A server-issued short-lived signed URL must serve the object.
      const signed = await admin.storage
        .from("videos")
        .createSignedUrl(path, 60);
      assert.equal(signed.error, null);
      const res = await fetch(signed.data.signedUrl);
      assert.equal(res.status, 200, "signed URL should serve the object");
    } finally {
      await admin.storage
        .from("videos")
        .remove([path])
        .catch(() => {});
      if (userId) {
        await admin.auth.admin.deleteUser(userId).catch(() => {});
      }
    }
  },
);
