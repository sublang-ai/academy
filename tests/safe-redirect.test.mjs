// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

// Unit tests (implementation-level, per META-21) for the login return-to
// sanitizer used by the watch page's login gate (WATCH-7): only in-app paths
// are honored, open-redirect vectors fall back.

import { test } from "node:test";
import assert from "node:assert/strict";
import { safeInternalPath } from "../src/lib/safe-redirect.ts";

test("accepts an in-app absolute path", () => {
  assert.equal(
    safeInternalPath("/courses/abc/watch", "/courses"),
    "/courses/abc/watch",
  );
});

test("rejects an absolute URL", () => {
  assert.equal(safeInternalPath("https://evil.example", "/courses"), "/courses");
});

test("rejects a protocol-relative URL", () => {
  assert.equal(safeInternalPath("//evil.example", "/courses"), "/courses");
  assert.equal(safeInternalPath("/\\evil.example", "/courses"), "/courses");
});

test("rejects a path without a leading slash", () => {
  assert.equal(safeInternalPath("courses", "/courses"), "/courses");
});

test("rejects non-string input", () => {
  assert.equal(safeInternalPath(null, "/courses"), "/courses");
  assert.equal(safeInternalPath(undefined, "/courses"), "/courses");
  assert.equal(safeInternalPath(42, "/courses"), "/courses");
});
