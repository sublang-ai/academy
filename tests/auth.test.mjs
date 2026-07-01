// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

// Integration test for email+password auth (AUTH-1..AUTH-4).
// Requires a real Supabase project with email confirmation disabled (DR-001);
// skipped (not failed) when the env vars are absent.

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
  "email+password: sign up, sign in, reject wrong password, sign out (AUTH-1..AUTH-4)",
  { skip },
  async () => {
    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false },
    });
    const client = createClient(url, anonKey, {
      auth: { persistSession: false },
    });

    const email = `auth-check-${Date.now()}@example.com`;
    const password = "Test-Password-123456";
    let userId;

    try {
      // Sign up creates an account (AUTH-1).
      const signUp = await client.auth.signUp({ email, password });
      assert.equal(signUp.error, null, "sign up succeeds");
      assert.ok(signUp.data.user, "sign up returns a user");
      userId = signUp.data.user.id;

      // Correct credentials establish a session (AUTH-2).
      const ok = await client.auth.signInWithPassword({ email, password });
      assert.equal(ok.error, null, "sign in succeeds");
      assert.ok(ok.data.session, "sign in returns a session");

      // Wrong password is rejected with no session (AUTH-3).
      const bad = await client.auth.signInWithPassword({
        email,
        password: "wrong-password",
      });
      assert.ok(bad.error, "wrong password is rejected");
      assert.equal(bad.data.session, null);

      // Sign out ends the session (AUTH-4).
      await client.auth.signOut();
      const after = await client.auth.getSession();
      assert.equal(after.data.session, null, "no session after sign out");
    } finally {
      if (userId) {
        await admin.auth.admin.deleteUser(userId).catch(() => {});
      }
    }
  },
);
