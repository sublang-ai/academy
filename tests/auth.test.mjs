// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

// Supabase Auth backend checks for email+password (AUTH-9..AUTH-11): verifies
// the auth capability the server actions rely on — NOT the app's server-action,
// cookie, or auth-aware-header surface, which is covered by the browser-driven
// end-to-end smoke (delivered with the e2e harness).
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
  "email+password: sign up, sign in, reject wrong password, sign out (AUTH-9..AUTH-11)",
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
      // Sign up creates an account and starts a session (AUTH-9).
      const signUp = await client.auth.signUp({ email, password });
      assert.equal(signUp.error, null, "sign up succeeds");
      assert.ok(signUp.data.user, "sign up returns a user");
      assert.ok(signUp.data.session, "sign up establishes a session");
      userId = signUp.data.user.id;

      // Correct credentials establish a session (AUTH-2).
      const ok = await client.auth.signInWithPassword({ email, password });
      assert.equal(ok.error, null, "sign in succeeds");
      assert.ok(ok.data.session, "sign in returns a session");

      // From a logged-out client, a wrong password is rejected and establishes
      // no session (AUTH-3). A fresh client avoids masking by the session above.
      const loggedOut = createClient(url, anonKey, {
        auth: { persistSession: false },
      });
      const bad = await loggedOut.auth.signInWithPassword({
        email,
        password: "wrong-password",
      });
      assert.ok(bad.error, "wrong password is rejected");
      const badSession = await loggedOut.auth.getSession();
      assert.equal(
        badSession.data.session,
        null,
        "invalid login establishes no session",
      );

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
