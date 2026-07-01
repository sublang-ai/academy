// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

// Unit tests (implementation-level, per META-21) for the admin-email allowlist
// rule that authorizes course management (ADMIN-4).

import { test } from "node:test";
import assert from "node:assert/strict";
import { isAllowedAdmin } from "../src/lib/admin-allowlist.ts";

test("matches an allow-listed email, case-insensitively", () => {
  assert.equal(isAllowedAdmin("admin@example.com", "admin@example.com"), true);
  assert.equal(isAllowedAdmin("Admin@Example.COM", "admin@example.com"), true);
});

test("trims whitespace in both the email and the allowlist", () => {
  assert.equal(isAllowedAdmin(" a@b.com ", " a@b.com , c@d.com "), true);
  assert.equal(isAllowedAdmin("c@d.com", " a@b.com , c@d.com "), true);
});

test("rejects an email that is not in the allowlist", () => {
  assert.equal(isAllowedAdmin("x@y.com", "a@b.com"), false);
});

test("rejects when the allowlist is empty or unset", () => {
  assert.equal(isAllowedAdmin("a@b.com", ""), false);
  assert.equal(isAllowedAdmin("a@b.com", undefined), false);
});

test("rejects a missing email", () => {
  assert.equal(isAllowedAdmin(null, "a@b.com"), false);
  assert.equal(isAllowedAdmin(undefined, "a@b.com"), false);
  assert.equal(isAllowedAdmin("", "a@b.com"), false);
});
