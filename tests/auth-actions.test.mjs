// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

// Unit tests (implementation-level, per META-21) for the extracted
// authenticate() helper — the credential parsing, sign-in vs sign-up dispatch,
// and error mapping shared by the signIn/signUp actions. Runs with no
// infrastructure via a fake Supabase client. It does NOT exercise the
// server-action wrappers (createClient/redirect) or signOut; those, and the
// cookie/header/persistence integration, are covered by build type-checking
// plus the browser-driven e2e smoke.

import { test } from "node:test";
import assert from "node:assert/strict";
import { authenticate } from "../src/app/auth/authenticate.ts";

function form(fields) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

function fakeSupabase(calls) {
  return {
    auth: {
      async signInWithPassword(credentials) {
        calls.push(["signInWithPassword", credentials]);
        return credentials.password === "right"
          ? { data: {}, error: null }
          : { data: {}, error: { message: "Invalid login credentials" } };
      },
      async signUp(credentials) {
        calls.push(["signUp", credentials]);
        return { data: {}, error: null };
      },
    },
  };
}

test("signin parses the form and calls signInWithPassword", async () => {
  const calls = [];
  const error = await authenticate(
    fakeSupabase(calls),
    "signin",
    form({ email: "a@b.com", password: "right" }),
  );
  assert.equal(error, null);
  assert.deepEqual(calls, [
    ["signInWithPassword", { email: "a@b.com", password: "right" }],
  ]);
});

test("signin returns the error message on failure", async () => {
  const error = await authenticate(
    fakeSupabase([]),
    "signin",
    form({ email: "a@b.com", password: "wrong" }),
  );
  assert.equal(error, "Invalid login credentials");
});

test("signup dispatches to signUp", async () => {
  const calls = [];
  const error = await authenticate(
    fakeSupabase(calls),
    "signup",
    form({ email: "c@d.com", password: "pw123456" }),
  );
  assert.equal(error, null);
  assert.deepEqual(calls, [
    ["signUp", { email: "c@d.com", password: "pw123456" }],
  ]);
});

test("missing form fields become empty strings", async () => {
  const calls = [];
  await authenticate(fakeSupabase(calls), "signin", new FormData());
  assert.deepEqual(calls, [["signInWithPassword", { email: "", password: "" }]]);
});
